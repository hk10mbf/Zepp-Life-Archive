const { getDatabase, saveDatabase } = require('../connection');

/**
 * Convert sql.js result to object
 */
function resultToObject(result) {
  if (!result[0] || !result[0].values[0]) return null;
  
  const columns = result[0].columns;
  const row = result[0].values[0];
  
  const obj = {};
  columns.forEach((col, idx) => {
    obj[col] = row[idx];
  });
  
  return obj;
}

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
 * Check if file already imported
 */
async function isFileImported(dataset, sha256) {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT id, sha256, imported_at
    FROM imported_files
    WHERE dataset = ? AND sha256 = ?
  `, [dataset, sha256]);
  
  return resultToObject(result);
}

/**
 * Record imported file
 */
async function recordImportedFile(data) {
  const db = await getDatabase();
  
  db.run(`
    INSERT INTO imported_files (
      dataset, filename, filepath, sha256, file_size,
      records_total, records_imported, records_skipped,
      imported_at, batch_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), ?, ?)
  `, [
    data.dataset,
    data.filename,
    data.filepath,
    data.sha256,
    data.fileSize,
    data.recordsTotal || 0,
    data.recordsImported || 0,
    data.recordsSkipped || 0,
    data.batchId,
    data.status || 'completed'
  ]);
  
  const result = db.exec('SELECT last_insert_rowid() as id');
  await saveDatabase();
  
  return result[0].values[0][0];
}

/**
 * Update imported file
 */
async function updateImportedFile(fileId, updates) {
  const db = await getDatabase();
  
  const fields = [];
  const values = [];
  
  for (const [key, value] of Object.entries(updates)) {
    fields.push(`${key} = ?`);
    values.push(value);
  }
  
  values.push(fileId);
  
  db.run(`
    UPDATE imported_files
    SET ${fields.join(', ')}
    WHERE id = ?
  `, values);
  
  await saveDatabase();
}

/**
 * Get files by dataset
 */
async function getFilesByDataset(dataset) {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT * FROM imported_files
    WHERE dataset = ?
    ORDER BY imported_at DESC
  `, [dataset]);
  
  return resultsToArray(result);
}

/**
 * Get files by batch
 */
async function getFilesByBatch(batchId) {
  const db = await getDatabase();
  
  const result = db.exec(`
    SELECT * FROM imported_files
    WHERE batch_id = ?
    ORDER BY imported_at
  `, [batchId]);
  
  return resultsToArray(result);
}

module.exports = {
  isFileImported,
  recordImportedFile,
  updateImportedFile,
  getFilesByDataset,
  getFilesByBatch
};
