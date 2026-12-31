const fs = require('fs');
const path = require('path');
const { getDatabase } = require('../database/connection');

/**
 * Convert sql.js result to records array
 */
function resultToRecords(result, columns) {
  if (!result[0]) return [];
  
  const cols = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    cols.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
}

/**
 * Export table to SQL
 */
async function exportTableToSQL(dataset, outputPath) {
  const db = await getDatabase();
  
  let sql = `-- Table: ${dataset.tableName}\n`;
  sql += `-- Description: ${dataset.description}\n`;
  sql += `-- Exported: ${new Date().toISOString()}\n\n`;
  
  // CREATE TABLE statement
  const columns = dataset.columns.map(col => {
    const colName = col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name;
    return `  ${colName} ${col.type}`;
  });
  
  const primaryKeys = dataset.columns
    .filter(col => col.primaryKey)
    .map(col => col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name);
  
  if (primaryKeys.length > 0) {
    columns.push(`  PRIMARY KEY (${primaryKeys.join(', ')})`);
  }
  
  sql += `CREATE TABLE IF NOT EXISTS ${dataset.tableName} (\n`;
  sql += columns.join(',\n');
  sql += '\n);\n\n';
  
  // INSERT statements
  const result = db.exec(`SELECT * FROM ${dataset.tableName}`);
  const records = resultToRecords(result);
  
  if (records.length > 0) {
    const columnNames = dataset.columns.map(col => {
      return col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name;
    }).join(', ');
    
    sql += `-- Data (${records.length} records)\n`;
    
    for (const record of records) {
      const values = dataset.columns.map(col => {
        const value = record[col.name];
        
        if (value === null || value === undefined) {
          return 'NULL';
        }
        
        if (typeof value === 'number') {
          return String(value);
        }
        
        return "'" + String(value).replace(/'/g, "''") + "'";
      }).join(', ');
      
      sql += `INSERT OR IGNORE INTO ${dataset.tableName} (${columnNames}) VALUES (${values});\n`;
    }
  }
  
  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, sql, 'utf-8');
  
  return records.length;
}

/**
 * Export all data tables to SQL
 */
async function exportAllToSQL(outputDir, datasets) {
  const results = {};
  
  for (const dataset of datasets) {
    const outputPath = path.join(outputDir, `${dataset.tableName}.sql`);
    
    try {
      const count = await exportTableToSQL(dataset, outputPath);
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

/**
 * Export all to single SQL file
 */
async function exportAllToSingleSQL(outputPath, datasets) {
  const db = await getDatabase();
  
  let sql = `-- Zepp Life Health Data Export\n`;
  sql += `-- Generated: ${new Date().toISOString()}\n`;
  sql += `-- Source: Zepp Life Archive Database\n\n`;
  
  sql += `-- ==========================================\n`;
  sql += `-- CREATE TABLES\n`;
  sql += `-- ==========================================\n\n`;
  
  // CREATE TABLE statements
  for (const dataset of datasets) {
    const columns = dataset.columns.map(col => {
      const colName = col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name;
      return `  ${colName} ${col.type}`;
    });
    
    const primaryKeys = dataset.columns
      .filter(col => col.primaryKey)
      .map(col => col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name);
    
    if (primaryKeys.length > 0) {
      columns.push(`  PRIMARY KEY (${primaryKeys.join(', ')})`);
    }
    
    sql += `-- ${dataset.description}\n`;
    sql += `CREATE TABLE IF NOT EXISTS ${dataset.tableName} (\n`;
    sql += columns.join(',\n');
    sql += '\n);\n\n';
  }
  
  sql += `-- ==========================================\n`;
  sql += `-- INSERT DATA\n`;
  sql += `-- ==========================================\n\n`;
  
  let totalRecords = 0;
  
  // INSERT statements
  for (const dataset of datasets) {
    const result = db.exec(`SELECT * FROM ${dataset.tableName}`);
    const records = resultToRecords(result);
    
    if (records.length === 0) {
      continue;
    }
    
    totalRecords += records.length;
    
    sql += `-- Dataset: ${dataset.name} (${records.length} records)\n`;
    
    const columnNames = dataset.columns.map(col => {
      return col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name;
    }).join(', ');
    
    for (const record of records) {
      const values = dataset.columns.map(col => {
        const value = record[col.name];
        
        if (value === null || value === undefined) {
          return 'NULL';
        }
        
        if (typeof value === 'number') {
          return String(value);
        }
        
        return "'" + String(value).replace(/'/g, "''") + "'";
      }).join(', ');
      
      sql += `INSERT OR IGNORE INTO ${dataset.tableName} (${columnNames}) VALUES (${values});\n`;
    }
    
    sql += '\n';
  }
  
  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(outputPath, sql, 'utf-8');
  
  return totalRecords;
}

module.exports = {
  exportTableToSQL,
  exportAllToSQL,
  exportAllToSingleSQL
};
