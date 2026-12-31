import { getDatabase, saveDatabase } from '#database/connection.js';
import type { SqlValue } from '#database/query-utils.js';
import { resultToObject, resultsToArray } from '#database/query-utils.js';

export interface BatchRecord {
  [key: string]: SqlValue | undefined;
  id?: number;
  status?: string;
  started_at?: string;
  completed_at?: string | null;
  records_inserted?: number;
  records_skipped?: number;
  records_conflicted?: number;
}

export interface BatchUpdates {
  [key: string]: string | number | null;
}

/**
 * Create new import batch
 */
export async function createBatch(): Promise<number> {
  const db = await getDatabase();

  db.run(`
    INSERT INTO import_batches (started_at, status)
    VALUES (datetime('now'), 'running')
  `);

  const result = db.exec('SELECT last_insert_rowid() as id');
  await saveDatabase();

  return result[0].values[0][0] as number;
}

/**
 * Update batch status
 */
export async function updateBatch(batchId: number, updates: BatchUpdates): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = ?`);
    values.push(value);
  }

  values.push(batchId);

  db.run(
    `
    UPDATE import_batches
    SET ${fields.join(', ')}
    WHERE id = ?
  `,
    values
  );

  await saveDatabase();
}

/**
 * Complete batch
 */
export async function completeBatch(batchId: number, success = true): Promise<void> {
  const db = await getDatabase();

  db.run(
    `
    UPDATE import_batches
    SET completed_at = datetime('now'),
        status = ?
    WHERE id = ?
  `,
    [success ? 'completed' : 'failed', batchId]
  );

  await saveDatabase();
}

/**
 * Get batch by ID
 */
export async function getBatch(batchId: number): Promise<BatchRecord | null> {
  const db = await getDatabase();

  const result = db.exec(
    `
    SELECT * FROM import_batches WHERE id = ?
  `,
    [batchId]
  );

  return resultToObject(result) as BatchRecord | null;
}

/**
 * Get recent batches
 */
export async function getRecentBatches(limit = 10): Promise<BatchRecord[]> {
  const db = await getDatabase();

  const result = db.exec(
    `
    SELECT * FROM import_batches
    ORDER BY started_at DESC
    LIMIT ?
  `,
    [limit]
  );

  return resultsToArray(result) as BatchRecord[];
}
