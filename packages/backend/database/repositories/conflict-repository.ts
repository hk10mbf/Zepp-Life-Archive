import { getDatabase, saveDatabase } from '#database/connection.js';
import type { SqlValue } from '#database/query-utils.js';
import { resultsToArray } from '#database/query-utils.js';

export interface ConflictRecord {
  [key: string]: SqlValue | undefined;
  id?: number;
  batch_id?: number;
  dataset?: string;
  natural_key?: string;
  conflict_type?: string;
  resolved?: number;
  detected_at?: string;
}

export interface ConflictData {
  batchId: number;
  fileId: number | null;
  dataset: string;
  tableName: string;
  naturalKey: string;
  recordFingerprint: string;
  existingData: unknown;
  newData: unknown;
  conflictType?: string;
}

/**
 * Record conflict
 */
export async function recordConflict(data: ConflictData): Promise<number> {
  const db = await getDatabase();

  db.run(
    `
    INSERT INTO import_conflicts (
      batch_id, file_id, dataset, table_name,
      natural_key, record_fingerprint,
      existing_data, new_data, conflict_type
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    [
      data.batchId,
      data.fileId,
      data.dataset,
      data.tableName,
      data.naturalKey,
      data.recordFingerprint,
      JSON.stringify(data.existingData),
      JSON.stringify(data.newData),
      data.conflictType ?? 'duplicate'
    ]
  );

  const result = db.exec('SELECT last_insert_rowid() as id');
  await saveDatabase();

  return result[0].values[0][0] as number;
}

/**
 * Get conflicts by batch
 */
export async function getConflictsByBatch(batchId: number): Promise<ConflictRecord[]> {
  const db = await getDatabase();

  const result = db.exec(
    `
    SELECT * FROM import_conflicts
    WHERE batch_id = ?
    ORDER BY detected_at
  `,
    [batchId]
  );

  return resultsToArray(result) as ConflictRecord[];
}

/**
 * Get unresolved conflicts
 */
export async function getUnresolvedConflicts(): Promise<ConflictRecord[]> {
  const db = await getDatabase();

  const result = db.exec(`
    SELECT * FROM import_conflicts
    WHERE resolved = 0
    ORDER BY detected_at DESC
  `);

  return resultsToArray(result) as ConflictRecord[];
}

/**
 * Mark conflict as resolved
 */
export async function resolveConflict(conflictId: number, resolution: string): Promise<void> {
  const db = await getDatabase();

  db.run(
    `
    UPDATE import_conflicts
    SET resolved = 1, resolution = ?
    WHERE id = ?
  `,
    [resolution, conflictId]
  );

  await saveDatabase();
}
