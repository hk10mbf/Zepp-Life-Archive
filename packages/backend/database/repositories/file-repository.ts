import { getDatabase, saveDatabase } from '#database/connection.js';
import type { SqlValue } from '#database/query-utils.js';
import { resultToObject, resultsToArray } from '#database/query-utils.js';

export interface ImportedFileRecord {
  [key: string]: SqlValue | undefined;
  id?: number;
  dataset?: string;
  filename?: string;
  filepath?: string;
  sha256?: string;
  imported_at?: string;
  batch_id?: number | null;
  status?: string;
}

export interface ImportedFileData {
  dataset: string;
  filename: string;
  filepath: string;
  sha256: string;
  fileSize: number;
  recordsTotal?: number;
  recordsImported?: number;
  recordsSkipped?: number;
  batchId: number | null;
  status?: string;
}

export interface FileUpdates {
  [key: string]: string | number | null;
}

/**
 * Check if file already imported
 */
export async function isFileImported(
  dataset: string,
  sha256: string
): Promise<ImportedFileRecord | null> {
  const db = await getDatabase();

  const result = db.exec(
    `
    SELECT id, sha256, imported_at
    FROM imported_files
    WHERE dataset = ? AND sha256 = ?
  `,
    [dataset, sha256]
  );

  return resultToObject(result) as ImportedFileRecord | null;
}

/**
 * Record imported file
 */
export async function recordImportedFile(data: ImportedFileData): Promise<number> {
  const db = await getDatabase();

  db.run(
    `
    INSERT INTO imported_files (
      dataset, filename, filepath, sha256, file_size,
      records_total, records_imported, records_skipped,
      imported_at, batch_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?, ?)
  `,
    [
      data.dataset,
      data.filename,
      data.filepath,
      data.sha256,
      data.fileSize,
      data.recordsTotal ?? 0,
      data.recordsImported ?? 0,
      data.recordsSkipped ?? 0,
      data.batchId,
      data.status ?? 'completed'
    ]
  );

  const result = db.exec('SELECT last_insert_rowid() as id');
  await saveDatabase();

  return result[0].values[0][0] as number;
}

/**
 * Update imported file
 */
export async function updateImportedFile(fileId: number, updates: FileUpdates): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = ?`);
    values.push(value);
  }

  values.push(fileId);

  db.run(
    `
    UPDATE imported_files
    SET ${fields.join(', ')}
    WHERE id = ?
  `,
    values
  );

  await saveDatabase();
}

/**
 * Get files by dataset
 */
export async function getFilesByDataset(dataset: string): Promise<ImportedFileRecord[]> {
  const db = await getDatabase();

  const result = db.exec(
    `
    SELECT * FROM imported_files
    WHERE dataset = ?
    ORDER BY imported_at DESC
  `,
    [dataset]
  );

  return resultsToArray(result) as ImportedFileRecord[];
}

/**
 * Get files by batch
 */
export async function getFilesByBatch(batchId: number): Promise<ImportedFileRecord[]> {
  const db = await getDatabase();

  const result = db.exec(
    `
    SELECT * FROM imported_files
    WHERE batch_id = ?
    ORDER BY imported_at
  `,
    [batchId]
  );

  return resultsToArray(result) as ImportedFileRecord[];
}
