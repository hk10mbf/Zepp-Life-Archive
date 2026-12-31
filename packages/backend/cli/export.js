#!/usr/bin/env node

const path = require('path');
const { closeDatabase } = require('../database/connection');
const { exportAllToJSON } = require('../exporters/json-exporter');
const { exportAllToSQL, exportAllToSingleSQL } = require('../exporters/sql-exporter');
const paths = require('../lib/paths');

const config = require(path.join(paths.CONFIG_DIR, 'default.json'));
const datasetsConfig = require(path.join(paths.CONFIG_DIR, 'datasets.json'));

async function exportData() {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║          Zepp Life Archive - Data Export                      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  
  const format = process.argv[2] || 'both'; // json, sql, or both
  
  try {
    // Export to JSON
    if (format === 'json' || format === 'both') {
      console.log('📄 Exporting to JSON...\n');
      
      const jsonDir = path.resolve(process.cwd(), config.paths.exports.json);
      const jsonResults = await exportAllToJSON(jsonDir, datasetsConfig.datasets, config.export.prettyJson);
      
      for (const [table, result] of Object.entries(jsonResults)) {
        if (result.success) {
          console.log(`  ✓ ${table}: ${result.records.toLocaleString()} records`);
        } else {
          console.log(`  ✗ ${table}: ${result.error}`);
        }
      }
      
      console.log(`\n  Output: ${jsonDir}\n`);
    }
    
    // Export to SQL
    if (format === 'sql' || format === 'both') {
      console.log('📄 Exporting to SQL...\n');
      
      const sqlDir = path.resolve(process.cwd(), config.paths.exports.sql);
      
      // Individual files
      const sqlResults = await exportAllToSQL(sqlDir, datasetsConfig.datasets);
      
      for (const [table, result] of Object.entries(sqlResults)) {
        if (result.success) {
          console.log(`  ✓ ${table}.sql: ${result.records.toLocaleString()} records`);
        } else {
          console.log(`  ✗ ${table}.sql: ${result.error}`);
        }
      }
      
      // Single combined file
      console.log('\n  Creating combined SQL file...');
      const combinedPath = path.join(sqlDir, 'zepp-life-complete.sql');
      const totalRecords = await exportAllToSingleSQL(combinedPath, datasetsConfig.datasets);
      console.log(`  ✓ zepp-life-complete.sql: ${totalRecords.toLocaleString()} total records`);
      
      console.log(`\n  Output: ${sqlDir}\n`);
    }
    
    console.log('✅ Export completed successfully!\n');
    
  } catch (error) {
    console.error(`\n❌ Export failed: ${error.message}\n`);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

// Show help
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
Usage: npm run export [format]

Formats:
  json  - Export to JSON only
  sql   - Export to SQL only
  both  - Export to both formats (default)

Examples:
  npm run export
  npm run export json
  npm run export sql
  `);
  process.exit(0);
}

// Run
exportData();
