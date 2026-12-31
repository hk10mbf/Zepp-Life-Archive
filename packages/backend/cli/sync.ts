import path from 'node:path';
import {
  initializeDatabase,
  createDataTable,
  closeDatabase
} from '#database/connection.js';
import { scanAllDatasets } from '@zepp/core';
import { importDataset } from '#importers/import-manager.js';
import * as batchRepo from '#database/repositories/batch-repository.js';
import { appConfig, datasetsConfig } from '#lib/config.js';

interface GlobalStats {
  filesScanned: number;
  filesProcessed: number;
  filesSkipped: number;
  filesFailed: number;
  recordsInserted: number;
  recordsSkipped: number;
  recordsConflicted: number;
}

async function sync(): Promise<void> {
  console.log('\n🔄 Starting synchronization...\n');

  try {
    // Initialize database
    console.log('📦 Initializing database...');
    await initializeDatabase();

    // Create data tables
    for (const dataset of datasetsConfig.datasets) {
      await createDataTable(dataset);
    }
    console.log('✓ Database ready\n');

    // Create batch
    const batchId = await batchRepo.createBatch();
    console.log(`📝 Batch ID: ${batchId}\n`);

    // Scan for files
    const incomingPath = path.resolve(process.cwd(), appConfig.paths.incoming);
    console.log(`📂 Scanning: ${incomingPath}\n`);

    const scanResults = scanAllDatasets(incomingPath, datasetsConfig.datasets);

    // Count total files
    let totalFiles = 0;
    for (const dataset of datasetsConfig.datasets) {
      totalFiles += scanResults[dataset.name].length;
    }

    console.log(`Found ${totalFiles} file(s) across ${datasetsConfig.datasets.length} datasets\n`);

    if (totalFiles === 0) {
      console.log('⚠️  No files to import');
      await batchRepo.completeBatch(batchId, false);
      await batchRepo.updateBatch(batchId, { error_message: 'No files found' });
      return;
    }

    // Import each dataset
    const globalStats: GlobalStats = {
      filesScanned: totalFiles,
      filesProcessed: 0,
      filesSkipped: 0,
      filesFailed: 0,
      recordsInserted: 0,
      recordsSkipped: 0,
      recordsConflicted: 0
    };

    for (const dataset of datasetsConfig.datasets) {
      const files = scanResults[dataset.name];

      if (files.length === 0) {
        continue;
      }

      const stats = await importDataset(files, dataset, batchId);

      globalStats.filesProcessed += stats.filesProcessed;
      globalStats.filesSkipped += stats.filesSkipped;
      globalStats.recordsInserted += stats.recordsImported;
      globalStats.recordsSkipped += stats.recordsSkipped;
      globalStats.recordsConflicted += stats.conflicts;
    }

    // Update batch
    await batchRepo.updateBatch(batchId, {
      files_scanned: globalStats.filesScanned,
      files_processed: globalStats.filesProcessed,
      files_skipped: globalStats.filesSkipped,
      files_failed: globalStats.filesFailed,
      records_inserted: globalStats.recordsInserted,
      records_skipped: globalStats.recordsSkipped,
      records_conflicted: globalStats.recordsConflicted
    });

    await batchRepo.completeBatch(batchId, true);

    // Summary
    console.log(`\n${'═'.repeat(70)}`);
    console.log('✅ SYNC COMPLETED');
    console.log('═'.repeat(70));
    console.log(`Batch ID: ${batchId}`);
    console.log(`\nFiles:`);
    console.log(`  Scanned:   ${globalStats.filesScanned}`);
    console.log(`  Processed: ${globalStats.filesProcessed}`);
    console.log(`  Skipped:   ${globalStats.filesSkipped}`);
    console.log(`\nRecords:`);
    console.log(`  Inserted:  ${globalStats.recordsInserted.toLocaleString()}`);
    console.log(`  Skipped:   ${globalStats.recordsSkipped.toLocaleString()}`);
    console.log(`  Conflicts: ${globalStats.recordsConflicted.toLocaleString()}`);

    if (globalStats.recordsConflicted > 0) {
      console.log(`\n⚠️  ${globalStats.recordsConflicted} conflict(s) detected`);
      console.log(`   Review them with: SELECT * FROM import_conflicts WHERE batch_id = ${batchId};`);
    }

    console.log(`\n📊 Database: ${path.resolve(process.cwd(), appConfig.database.path)}`);
    console.log('');
  } catch (error) {
    console.error(`\n❌ Error: ${(error as Error).message}`);
    console.error((error as Error).stack);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

// Run
sync();
