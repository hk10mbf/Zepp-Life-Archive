const { getDatabase, saveDatabase } = require('../connection');

/**
 * Create new import batch
 */
async function createBatch() {
  const db = await getDatabase();
  
  db.run(`
    INSERT INTO import_batches (started_at, status)
    VALUES (datetime('now'), 'running')
  `);
  
  const result = db.exec('SELECT last_insert_rowid() as id');
  await saveDatabase();
  
  return result[0].values[0][0];
}

/**
 * Update batch status
 */
async function updateBatch(batchId, updates) {
  const db = await getDatabase();
  
  const fields = [];
  const values = [];
  
  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = ?`);
    values.push(value);
  }
  
  values.push(batchId);
  
  db.run(`
    UPDATE import_batches
    SET ${fields.join(', ')}
    WHERE id = ?
  `, values);
  
  await saveDatabase();
}

/**
 * Complete batch
 */
async function completeBatch(batchId, success = true) {
  const db = await getDatabase();
  
  db.run(`
    UPDATE import_batches
    SET completed_at = datetime('now'),
        status = ?
    WHERE id = ?
  `, [success ? 'completed' : 'failed', batchId]);
  
  await saveDatabase();
}

/**
 * Get batch by ID
 */
async function getBatch(batchId) {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT * FROM import_batches WHERE id = ?
  `, [batchId]);
  
  if (!result[0] || !result[0].values[0]) return null;
  
  const columns = result[0].columns;
  const row = result[0].values[0];
  
  const batch = {};
  columns.forEach((col, idx) => {
    batch[col] = row[idx];
  });
  
  return batch;
}

/**
 * Get recent batches
 */
async function getRecentBatches(limit = 10) {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT * FROM import_batches
    ORDER BY started_at DESC
    LIMIT ?
  `, [limit]);
  
  if (!result[0]) return [];
  
  const columns = result[0].columns;
  const batches = result[0].values.map(row => {
    const batch = {};
    columns.forEach((col, idx) => {
      batch[col] = row[idx];
    });
    return batch;
  });
  
  return batches;
}

module.exports = {
  createBatch,
  updateBatch,
  completeBatch,
  getBatch,
  getRecentBatches
};
