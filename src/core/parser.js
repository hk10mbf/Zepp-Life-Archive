const fs = require('fs');
const { parse } = require('csv-parse/sync');

/**
 * Parse CSV file
 */
function parseCSV(filepath) {
  let content = fs.readFileSync(filepath, 'utf-8');
  
  // Remove BOM if present
  if (content.charCodeAt(0) === 0xFEFF) {
    content = content.slice(1);
  }
  
  if (!content.trim()) {
    return [];
  }
  
  try {
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
      bom: true
    });
    
    return records;
  } catch (error) {
    throw new Error(`Failed to parse CSV: ${error.message}`);
  }
}

/**
 * Validate record against dataset schema
 */
function validateRecord(record, dataset) {
  const errors = [];
  
  // Check required columns
  for (const col of dataset.columns) {
    if (col.primaryKey && !record[col.name]) {
      errors.push(`Missing required field: ${col.name}`);
    }
  }
  
  return errors;
}

module.exports = {
  parseCSV,
  validateRecord
};
