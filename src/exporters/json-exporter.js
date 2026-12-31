const fs = require('fs');
const path = require('path');
const { getDatabase } = require('../database/connection');

/**
 * Export table to JSON
 */
async function exportTableToJSON(tableName, outputPath, pretty = true) {
  const db = await getDatabase();
  
  const result = db.exec(`SELECT * FROM ${tableName}`);
  
  let records = [];
  if (result[0]) {
    const columns = result[0].columns;
    records = result[0].values.map(row => {
      const obj = {};
      columns.forEach((col, idx) => {
        obj[col] = row[idx];
      });
      return obj;
    });
  }
  
  const json = pretty 
    ? JSON.stringify(records, null, 2)
    : JSON.stringify(records);
  
  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, json, 'utf-8');
  
  return records.length;
}

/**
 * Export all data tables to JSON
 */
async function exportAllToJSON(outputDir, datasets, pretty = true) {
  const results = {};
  
  for (const dataset of datasets) {
    const outputPath = path.join(outputDir, `${dataset.tableName}.json`);
    
    try {
      const count = await exportTableToJSON(dataset.tableName, outputPath, pretty);
      results[dataset.tableName] = {
        success: true,
        records: count,
        path: outputPath
      };
    } catch (error) {
      results[dataset.tableName] = {
        success: false,
        error: error.message
      };
    }
  }
  
  return results;
}

module.exports = {
  exportTableToJSON,
  exportAllToJSON
};
