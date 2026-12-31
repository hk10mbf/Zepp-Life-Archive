const { getDatabase, saveDatabase } = require('../database/connection');
const { sha256File, recordFingerprint, naturalKeyHash } = require('../core/hasher');
const { parseCSV, validateRecord } = require('../core/parser');
const logger = require('../core/logger');
const batchRepo = require('../database/repositories/batch-repository');
const fileRepo = require('../database/repositories/file-repository');
const conflictRepo = require('../database/repositories/conflict-repository');

/**
 * Import a single file
 */
async function importFile(filepath, filename, dataset, batchId) {
  const db = await getDatabase();
  
  logger.info(`Processing: ${filename}`);
  
  // Calculate file hash
  const fileHash = sha256File(filepath);
  const fileSize = require('fs').statSync(filepath).size;
  
  // Check if already imported
  const existing = await fileRepo.isFileImported(dataset.name, fileHash);
  if (existing) {
    logger.info(`  → Already imported (${existing.imported_at}), skipping`);
    return {
      skipped: true,
      reason: 'already_imported',
      hash: fileHash
    };
  }
  
  // Parse CSV
  let records;
  try {
    records = parseCSV(filepath);
  } catch (error) {
    logger.error(`  → Failed to parse: ${error.message}`);
    return {
      error: true,
      message: error.message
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
      skipped: 0,
      total: 0
    };
  }
  
  logger.info(`  → Found ${records.length} records`);
  
  // Natural keys
  const naturalKeys = dataset.naturalKey || dataset.columns.filter(c => c.primaryKey).map(c => c.name);
  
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
    const keyValues = naturalKeys.map(key => record[key]);
    const whereClause = naturalKeys.map(key => {
      const colName = key.includes('(') || key.includes('/') ? `"${key}"` : key;
      return `${colName} = ?`;
    }).join(' AND ');
    
    const checkResult = db.exec(`
      SELECT * FROM ${dataset.tableName}
      WHERE ${whereClause}
    `, keyValues);
    
    const existing = checkResult[0] && checkResult[0].values[0];
    
    if (existing) {
      // Build existing object
      const existingObj = {};
      checkResult[0].columns.forEach((col, idx) => {
        existingObj[col] = existing[idx];
      });
      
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
      db.run(`
        INSERT INTO ${dataset.tableName} (${columnNames.join(', ')})
        VALUES (${placeholders})
      `, values);
      imported++;
    } catch (error) {
      logger.error(`  → Insert error: ${error.message}`);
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
    skipped,
    conflicts,
    total: records.length,
    fileId
  };
}

/**
 * Import dataset
 */
async function importDataset(files, dataset, batchId) {
  logger.step(`Dataset: ${dataset.name}`);
  
  const stats = {
    filesProcessed: 0,
    filesSkipped: 0,
    recordsImported: 0,
    recordsSkipped: 0,
    conflicts: 0
  };
  
  for (const file of files) {
    const result = await importFile(file.filepath, file.filename, dataset, batchId);
    
    if (result.skipped) {
      stats.filesSkipped++;
    } else if (result.error) {
      // Error handled
    } else {
      stats.filesProcessed++;
      stats.recordsImported += result.imported || 0;
      stats.recordsSkipped += result.skipped || 0;
      stats.conflicts += result.conflicts || 0;
    }
  }
  
  return stats;
}

module.exports = {
  importFile,
  importDataset
};
