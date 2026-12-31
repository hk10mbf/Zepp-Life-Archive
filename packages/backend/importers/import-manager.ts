import fs from 'node:fs';
import { getDatabase, saveDatabase } from '#database/connection.js';
import {
  sha256File,
  recordFingerprint,
  parseCSV,
  validateRecord,
  logger
} from '@zepp/core';
import type { CsvRecord, DatasetConfig, ScannedFile, FileImportResult, DatasetImportStats } from '@zepp/core';
import * as batchRepo from '#database/repositories/batch-repository.js';
import * as fileRepo from '#database/repositories/file-repository.js';
import * as conflictRepo from '#database/repositories/conflict-repository.js';
import { resultToObject } from '#database/query-utils.js';

/**
 * Import a single file
 */
export async function importFile(
  filepath: string,
  filename: string,
  dataset: DatasetConfig,
  batchId: number
): Promise<FileImportResult> {
  const db = await getDatabase();

  logger.info(`Processing: ${filename}`);

  // Calculate file hash
  const fileHash = sha256File(filepath);
  const fileSize = fs.statSync(filepath).size;

  // Check if already imported
  const existing = await fileRepo.isFileImported(dataset.name, fileHash);
  if (existing) {
    logger.info(`  → Already imported (${existing.imported_at}), skipping`);
    return {
      fileSkipped: true,
      reason: 'already_imported',
      hash: fileHash
    };
  }

  // Parse CSV
  let records: CsvRecord[];
  try {
    records = parseCSV(filepath);
  } catch (error) {
    logger.error(`  → Failed to parse: ${(error as Error).message}`);
    return {
      error: true,
      message: (error as Error).message
    };
  }

  if (records.length === 0) {
    logger.warn(`  → File is empty`);
    await fileRepo.recordImportedFile({
      dataset: dataset.name,
      filename,
      filepath,
      sha256: fileHash,
      fileSize,
      recordsTotal: 0,
      recordsImported: 0,
      recordsSkipped: 0,
      batchId,
      status: 'completed'
    });
    return {
      imported: 0,
      skippedRecords: 0,
      total: 0
    };
  }

  logger.info(`  → Found ${records.length} records`);

  // Natural keys
  const naturalKeys =
    dataset.naturalKey ??
    dataset.columns.filter(c => c.primaryKey).map(c => c.name);

  // Import records
  let imported = 0;
  let skipped = 0;
  let conflicts = 0;

  for (const record of records) {
    // Validate
    const errors = validateRecord(record, dataset);
    if (errors.length > 0) {
      logger.warn(`  → Validation error: ${errors.join(', ')}`);
      skipped++;
      continue;
    }

    // Check if record exists
    const keyValues = naturalKeys.map(key => record[key] ?? null);
    const whereClause = naturalKeys
      .map(key => {
        const colName = key.includes('(') || key.includes('/') ? `"${key}"` : key;
        return `${colName} = ?`;
      })
      .join(' AND ');

    const checkResult = db.exec(
      `
      SELECT * FROM ${dataset.tableName}
      WHERE ${whereClause}
    `,
      keyValues
    );

    const existingRow = checkResult[0]?.values[0];

    if (existingRow) {
      // Build existing object
      const existingObj = resultToObject(checkResult) as CsvRecord;

      // Check if content is different
      const existingFingerprint = recordFingerprint(existingObj);
      const newFingerprint = recordFingerprint(record);

      if (existingFingerprint !== newFingerprint) {
        // Conflict detected
        conflicts++;

        await conflictRepo.recordConflict({
          batchId,
          fileId: null,
          dataset: dataset.name,
          tableName: dataset.tableName,
          naturalKey: JSON.stringify(keyValues),
          recordFingerprint: newFingerprint,
          existingData: existingObj,
          newData: record,
          conflictType: 'modified'
        });

        logger.warn(`  → Conflict detected for key: ${JSON.stringify(keyValues)}`);
      }

      skipped++;
      continue;
    }

    // Insert record
    const columnNames = dataset.columns.map(col => {
      return col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name;
    });

    const values = dataset.columns.map(col => {
      const value = record[col.name];
      if (value === null || value === undefined || value === '' || value === 'null') {
        return null;
      }
      return value;
    });

    const placeholders = values.map(() => '?').join(', ');

    try {
      db.run(
        `
        INSERT INTO ${dataset.tableName} (${columnNames.join(', ')})
        VALUES (${placeholders})
      `,
        values
      );
      imported++;
    } catch (error) {
      logger.error(`  → Insert error: ${(error as Error).message}`);
      skipped++;
    }
  }

  await saveDatabase();

  // Record file import
  const fileId = await fileRepo.recordImportedFile({
    dataset: dataset.name,
    filename,
    filepath,
    sha256: fileHash,
    fileSize,
    recordsTotal: records.length,
    recordsImported: imported,
    recordsSkipped: skipped,
    batchId,
    status: 'completed'
  });

  logger.success(`  → Imported: ${imported}, Skipped: ${skipped}, Conflicts: ${conflicts}`);

  return {
    imported,
    skippedRecords: skipped,
    conflicts,
    total: records.length,
    fileId
  };
}

/**
 * Import dataset
 */
export async function importDataset(
  files: ScannedFile[],
  dataset: DatasetConfig,
  batchId: number
): Promise<DatasetImportStats> {
  logger.step(`Dataset: ${dataset.name}`);

  const stats: DatasetImportStats = {
    filesProcessed: 0,
    filesSkipped: 0,
    recordsImported: 0,
    recordsSkipped: 0,
    conflicts: 0
  };

  for (const file of files) {
    const result = await importFile(file.filepath, file.filename, dataset, batchId);

    if (result.fileSkipped) {
      stats.filesSkipped++;
    } else if (result.error) {
      // Error handled
    } else {
      stats.filesProcessed++;
      stats.recordsImported += result.imported ?? 0;
      stats.recordsSkipped += result.skippedRecords ?? 0;
      stats.conflicts += result.conflicts ?? 0;
    }
  }

  return stats;
}
