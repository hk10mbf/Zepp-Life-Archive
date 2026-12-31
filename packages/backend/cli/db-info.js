#!/usr/bin/env node

const path = require('path');
const fs = require('fs');
const { getDatabase, closeDatabase } = require('../database/connection');
const batchRepo = require('../database/repositories/batch-repository');
const paths = require('../lib/paths');

const config = require(path.join(paths.CONFIG_DIR, 'default.json'));
const datasetsConfig = require(path.join(paths.CONFIG_DIR, 'datasets.json'));

async function showDatabaseInfo() {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║          Zepp Life Archive - Database Information             ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  
  const dbPath = path.resolve(process.cwd(), config.database.path);
  
  // Check if database exists
  if (!fs.existsSync(dbPath)) {
    console.log('⚠️  Database not found. Run `npm run sync` first.\n');
    return;
  }
  
  const db = await getDatabase();
  
  // Database file info
  const stats = fs.statSync(dbPath);
  console.log('📄 Database File:');
  console.log(`   Path: ${dbPath}`);
  console.log(`   Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Modified: ${stats.mtime.toLocaleString()}\n`);
  
  // Recent batches
  console.log('📦 Recent Import Batches:');
  console.log('─'.repeat(70));
  const batches = await batchRepo.getRecentBatches(5);
  
  if (batches.length === 0) {
    console.log('   No batches found\n');
  } else {
    for (const batch of batches) {
      console.log(`   Batch #${batch.id} - ${batch.status}`);
      console.log(`     Started:  ${batch.started_at}`);
      console.log(`     Records:  +${batch.records_inserted} / ~${batch.records_skipped} / !${batch.records_conflicted}`);
      if (batch.completed_at) {
        console.log(`     Duration: ${calculateDuration(batch.started_at, batch.completed_at)}`);
      }
      console.log('');
    }
  }
  
  // Data tables stats
  console.log('📊 Data Tables:');
  console.log('─'.repeat(70));
  
  let totalRecords = 0;
  
  for (const dataset of datasetsConfig.datasets) {
    try {
      const result = db.exec(`SELECT COUNT(*) as count FROM ${dataset.tableName}`);
      const count = result[0] ? result[0].values[0][0] : 0;
      totalRecords += count;
      
      if (count > 0) {
        console.log(`   ${dataset.tableName.padEnd(20)} ${count.toLocaleString().padStart(10)} records`);
      }
    } catch (error) {
      console.log(`   ${dataset.tableName.padEnd(20)} ${'(not created)'.padStart(10)}`);
    }
  }
  
  console.log('   ' + '─'.repeat(32));
  console.log(`   ${'TOTAL'.padEnd(20)} ${totalRecords.toLocaleString().padStart(10)} records\n`);
  
  // System tables
  console.log('🔧 System Tables:');
  console.log('─'.repeat(70));
  
  const systemTables = [
    'imported_files',
    'import_batches',
    'import_conflicts',
    'import_errors',
    'dataset_registry'
  ];
  
  for (const table of systemTables) {
    try {
      const result = db.exec(`SELECT COUNT(*) as count FROM ${table}`);
      const count = result[0] ? result[0].values[0][0] : 0;
      console.log(`   ${table.padEnd(20)} ${count.toLocaleString().padStart(10)} records`);
    } catch (error) {
      // Table might not exist
    }
  }
  
  // Conflicts
  try {
    const result = db.exec('SELECT COUNT(*) as count FROM import_conflicts WHERE resolved = 0');
    const count = result[0] ? result[0].values[0][0] : 0;
    if (count > 0) {
      console.log(`\n⚠️  ${count} unresolved conflict(s)`);
      console.log('   Query: SELECT * FROM import_conflicts WHERE resolved = 0;');
    }
  } catch (error) {
    // Ignore
  }
  
  console.log('\n✅ Database information displayed\n');
  
  await closeDatabase();
}

function calculateDuration(start, end) {
  const startTime = new Date(start);
  const endTime = new Date(end);
  const diff = (endTime - startTime) / 1000; // seconds
  
  if (diff < 60) {
    return `${diff.toFixed(1)}s`;
  } else if (diff < 3600) {
    return `${(diff / 60).toFixed(1)}m`;
  } else {
    return `${(diff / 3600).toFixed(1)}h`;
  }
}

// Run
showDatabaseInfo();
