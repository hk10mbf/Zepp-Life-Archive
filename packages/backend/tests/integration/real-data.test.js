const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { getDatabase, closeDatabase } = require('../../src/database/connection');

console.log('Testing Real Data Integration...');

let passed = 0;
let failed = 0;

function test(name, fn) {
  return async () => {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (error) {
      console.log(`  ✗ ${name}`);
      console.log(`    Error: ${error.message}`);
      failed++;
    }
  };
}

async function runTests() {
  const dbPath = path.resolve(process.cwd(), 'data/database/zepp-life.db');
  
  console.log('Real Data Verification:');

  await test('database file exists', async () => {
    assert.ok(fs.existsSync(dbPath), 'Database file should exist');
    const stats = fs.statSync(dbPath);
    assert.ok(stats.size > 0, 'Database should not be empty');
  })();

  await test('contains all 11 data tables', async () => {
    const db = await getDatabase();
    const expectedTables = [
      'activity', 'activity_minute', 'activity_stage',
      'body', 'heartrate', 'heartrate_auto',
      'sleep', 'sleep_minute', 'sport', 'user'
    ];
    
    for (const table of expectedTables) {
      const result = db.exec(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name=?
      `, [table]);
      
      assert.ok(result[0] && result[0].values.length > 0, 
        `Table ${table} should exist`);
    }
  })();

  await test('contains all system tables', async () => {
    const db = await getDatabase();
    const systemTables = [
      'import_batches', 'imported_files', 'import_conflicts',
      'import_errors', 'dataset_registry', 'schema_migrations'
    ];
    
    for (const table of systemTables) {
      const result = db.exec(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name=?
      `, [table]);
      
      assert.ok(result[0] && result[0].values.length > 0, 
        `System table ${table} should exist`);
    }
  })();

  await test('has imported data', async () => {
    const db = await getDatabase();
    
    // Check total records across all tables
    const tables = ['activity', 'activity_minute', 'activity_stage', 
                   'body', 'heartrate', 'heartrate_auto',
                   'sleep', 'sleep_minute', 'sport', 'user'];
    
    let totalRecords = 0;
    for (const table of tables) {
      const result = db.exec(`SELECT COUNT(*) FROM ${table}`);
      if (result[0]) {
        totalRecords += result[0].values[0][0];
      }
    }
    
    assert.ok(totalRecords > 0, 'Should have imported data');
  })();

  await test('has import batch history', async () => {
    const db = await getDatabase();
    const result = db.exec('SELECT COUNT(*) FROM import_batches');
    
    assert.ok(result[0]);
    assert.ok(result[0].values[0][0] > 0, 'Should have at least one batch');
  })();

  await test('has file tracking records', async () => {
    const db = await getDatabase();
    const result = db.exec('SELECT COUNT(*) FROM imported_files');
    
    assert.ok(result[0]);
    assert.ok(result[0].values[0][0] > 0, 'Should have tracked files');
  })();

  await test('dataset registry is populated', async () => {
    const db = await getDatabase();
    const result = db.exec('SELECT COUNT(*) FROM dataset_registry');
    
    assert.ok(result[0]);
    assert.ok(result[0].values[0][0] >= 10, 'Should have dataset entries');
  })();

  await test('heartrate_auto has most records', async () => {
    const db = await getDatabase();
    const result = db.exec('SELECT COUNT(*) FROM heartrate_auto');
    
    assert.ok(result[0]);
    const count = result[0].values[0][0];
    assert.ok(count > 100000, 'heartrate_auto should have >100k records');
  })();

  await test('sleep and activity have same record count', async () => {
    const db = await getDatabase();
    
    const sleepResult = db.exec('SELECT COUNT(*) FROM sleep');
    const activityResult = db.exec('SELECT COUNT(*) FROM activity');
    
    assert.ok(sleepResult[0] && activityResult[0]);
    
    const sleepCount = sleepResult[0].values[0][0];
    const activityCount = activityResult[0].values[0][0];
    
    assert.strictEqual(sleepCount, activityCount, 
      'Sleep and activity should have same number of days');
  })();

  await test('all primary keys are properly set', async () => {
    const db = await getDatabase();
    
    // Check if tables have primary keys by checking PRAGMA
    const tables = ['activity', 'sleep', 'heartrate_auto'];
    
    for (const table of tables) {
      const result = db.exec(`PRAGMA table_info(${table})`);
      assert.ok(result[0], `Should get table info for ${table}`);
      
      // At least one column should be a primary key (pk = 1)
      const hasPK = result[0].values.some(row => row[5] === 1);
      assert.ok(hasPK, `Table ${table} should have primary key`);
    }
  })();

  await closeDatabase();

  console.log(`${'-'.repeat(50)}`);
  console.log(`Passed: ${passed} ✓`);
  if (failed > 0) {
    console.log(`Failed: ${failed} ✗`);
    process.exit(1);
  } else {
    console.log('All tests passed! ✓');
  }
}

runTests().catch(error => {
  console.error('Test error:', error);
  process.exit(1);
});
