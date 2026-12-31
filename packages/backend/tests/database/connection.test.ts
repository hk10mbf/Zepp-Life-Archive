import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getDatabase,
  initializeDatabase,
  createDataTable,
  closeDatabase,
  saveDatabase
} from '#database/connection.js';
import type { TableDefinition } from '#database/connection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('Testing Database Connection...');

const testDbPath = path.join(__dirname, '..', 'fixtures', 'test.db');
let passed = 0;
let failed = 0;

function test(name: string, fn: () => Promise<void>): () => Promise<void> {
  return async () => {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (error) {
      console.log(`  ✗ ${name}`);
      console.log(`    Error: ${(error as Error).message}`);
      failed++;
    }
  };
}

async function runTests(): Promise<void> {
  // Setup
  const dir = path.dirname(testDbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  process.env.TEST_MODE = 'true';

  // getDatabase tests
  console.log('getDatabase():');

  await test('returns database instance', async () => {
    const db = await getDatabase();
    assert.ok(db);
    assert.ok(typeof db.run === 'function');
    assert.ok(typeof db.exec === 'function');
  })();

  await test('returns same instance on multiple calls', async () => {
    const db1 = await getDatabase();
    const db2 = await getDatabase();
    assert.strictEqual(db1, db2);
  })();

  // initializeDatabase tests
  console.log('initializeDatabase():');

  await test('creates system tables', async () => {
    await initializeDatabase();

    const db = await getDatabase();
    const result = db.exec(`
      SELECT name FROM sqlite_master
      WHERE type='table' AND name IN (
        'schema_migrations',
        'import_batches',
        'imported_files',
        'import_conflicts',
        'dataset_registry'
      )
    `);

    assert.ok(result[0]);
    assert.ok(result[0].values.length >= 5);
  })();

  // createDataTable tests
  console.log('createDataTable():');

  await test('creates data table from dataset config', async () => {
    const dataset: TableDefinition = {
      name: 'TEST',
      tableName: 'test_table',
      description: 'Test table',
      columns: [
        { name: 'id', type: 'INTEGER', primaryKey: true },
        { name: 'name', type: 'TEXT' },
        { name: 'value', type: 'REAL' }
      ]
    };

    await createDataTable(dataset);

    const db = await getDatabase();
    const result = db.exec(`
      SELECT name FROM sqlite_master
      WHERE type='table' AND name='test_table'
    `);

    assert.ok(result[0]);
    assert.strictEqual(result[0].values.length, 1);
  })();

  await test('inserts record into dataset_registry', async () => {
    const db = await getDatabase();
    const result = db.exec(`
      SELECT * FROM dataset_registry WHERE name='TEST'
    `);

    assert.ok(result[0]);
    assert.strictEqual(result[0].values.length, 1);
  })();

  // saveDatabase tests
  console.log('saveDatabase():');

  await test('saves database to file', async () => {
    const db = await getDatabase();

    // Don't insert duplicate - table already has data from previous test
    // Just verify saveDatabase works
    await saveDatabase();

    // Check file exists and has content
    const dbPath = path.resolve(process.cwd(), 'data/database/zepp-life.db');
    assert.ok(fs.existsSync(dbPath));
    assert.ok(fs.statSync(dbPath).size > 0);
  })();

  // Cleanup
  await closeDatabase();

  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }

  if (fs.existsSync(dir)) {
    fs.rmdirSync(dir);
  }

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
