import path from 'node:path';
import { closeDatabase } from '#database/connection.js';
import { exportAllToJSON } from '#exporters/json-exporter.js';
import { exportAllToSQL, exportAllToSingleSQL } from '#exporters/sql-exporter.js';
import { appConfig, datasetsConfig } from '#lib/config.js';
import type { ExportResult } from '#exporters/json-exporter.js';

async function exportData(): Promise<void> {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║          Zepp Life Archive - Data Export                      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  const format = process.argv[2] || 'both'; // json, sql, or both

  try {
    // Export to JSON
    if (format === 'json' || format === 'both') {
      console.log('📄 Exporting to JSON...\n');

      const jsonDir = path.resolve(process.cwd(), appConfig.paths.exports.json);
      const jsonResults = await exportAllToJSON(
        jsonDir,
        datasetsConfig.datasets,
        appConfig.export?.prettyJson ?? true
      );

      for (const [table, result] of Object.entries(jsonResults)) {
        printResult(table, result);
      }

      console.log(`\n  Output: ${jsonDir}\n`);
    }

    // Export to SQL
    if (format === 'sql' || format === 'both') {
      console.log('📄 Exporting to SQL...\n');

      const sqlDir = path.resolve(process.cwd(), appConfig.paths.exports.sql);

      // Individual files
      const sqlResults = await exportAllToSQL(sqlDir, datasetsConfig.datasets);

      for (const [table, result] of Object.entries(sqlResults)) {
        printResult(`${table}.sql`, result);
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
    console.error(`\n❌ Export failed: ${(error as Error).message}\n`);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

function printResult(name: string, result: ExportResult): void {
  if (result.success) {
    console.log(`  ✓ ${name}: ${result.records?.toLocaleString()} records`);
  } else {
    console.log(`  ✗ ${name}: ${result.error}`);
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
