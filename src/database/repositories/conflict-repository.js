const { getDatabase, saveDatabase } = require('../connection');

/**
 * Convert sql.js results to array of objects
 */
function resultsToArray(result) {
  if (!result[0]) return [];
  
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
}

/**
 * Record conflict
 */
async function recordConflict(data) {
  const db = await getDatabase();
  
  db.run(`
    INSERT INTO import_conflicts (
      batch_id, file_id, dataset, table_name,
      natural_key, record_fingerprint,
      existing_data, new_data, conflict_type
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    data.batchId,
    data.fileId,
    data.dataset,
    data.tableName,
    data.naturalKey,
    data.recordFingerprint,
    JSON.stringify(data.existingData),
    JSON.stringify(data.newData),
    data.conflictType || 'duplicate'
  ]);
  
  const result = db.exec('SELECT last_insert_rowid() as id');
  await saveDatabase();
  
  return result[0].values[0][0];
}

/**
 * Get conflicts by batch
 */
async function getConflictsByBatch(batchId) {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT * FROM import_conflicts
    WHERE batch_id = ?
    ORDER BY detected_at
  `, [batchId]);
  
  return resultsToArray(result);
}

/**
 * Get unresolved conflicts
 */
async function getUnresolvedConflicts() {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT * FROM import_conflicts
    WHERE resolved = 0
    ORDER BY detected_at DESC
  `);
  
  return resultsToArray(result);
}

/**
 * Mark conflict as resolved
 */
async function resolveConflict(conflictId, resolution) {
  const db = await getDatabase();
  
  db.run(`
    UPDATE import_conflicts
    SET resolved = 1, resolution = ?
    WHERE id = ?
  `, [resolution, conflictId]);
  
  await saveDatabase();
}

module.exports = {
  recordConflict,
  getConflictsByBatch,
  getUnresolvedConflicts,
  resolveConflict
};
