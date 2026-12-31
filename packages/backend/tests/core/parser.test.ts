import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV, validateRecord } from '@zepp/core';
import type { CsvRecord, DatasetConfig } from '@zepp/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log('Testing Parser module...');

const testDir = path.join(__dirname, '..', 'fixtures');

// Setup
if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true });
}

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (error) {
    console.log(`  ✗ ${name}`);
    console.log(`    Error: ${(error as Error).message}`);
    failed++;
  }
}

// parseCSV tests
console.log('parseCSV():');

test('parses simple CSV file', () => {
  const csvPath = path.join(testDir, 'simple.csv');
  fs.writeFileSync(csvPath, 'name,age\nJohn,30\nJane,25');

  const records = parseCSV(csvPath);
  assert.strictEqual(records.length, 2);
  assert.strictEqual(records[0].name, 'John');
  assert.strictEqual(records[0].age, '30');
});

test('handles CSV with BOM', () => {
  const csvPath = path.join(testDir, 'bom.csv');
  const content = '﻿name,age\nJohn,30';
  fs.writeFileSync(csvPath, content, 'utf-8');

  const records = parseCSV(csvPath);
  assert.strictEqual(records.length, 1);
  assert.strictEqual(records[0].name, 'John');
});

test('returns empty array for empty file', () => {
  const csvPath = path.join(testDir, 'empty.csv');
  fs.writeFileSync(csvPath, '');

  const records = parseCSV(csvPath);
  assert.strictEqual(records.length, 0);
});

test('handles special characters', () => {
  const csvPath = path.join(testDir, 'special.csv');
  fs.writeFileSync(csvPath, 'name,value\n"John, Jr.",100\n"Jane\'s",200');

  const records = parseCSV(csvPath);
  assert.strictEqual(records.length, 2);
  assert.strictEqual(records[0].name, 'John, Jr.');
});

// validateRecord tests
console.log('validateRecord():');

const dataset: Pick<DatasetConfig, 'columns'> = {
  columns: [
    { name: 'id', type: 'INTEGER', primaryKey: true },
    { name: 'name', type: 'TEXT', primaryKey: true },
    { name: 'age', type: 'INTEGER' }
  ]
};

test('passes validation for valid record', () => {
  const record: CsvRecord = { id: '1', name: 'John', age: '30' };
  const errors = validateRecord(record, dataset);
  assert.strictEqual(errors.length, 0);
});

test('fails validation for missing primary key', () => {
  const record: CsvRecord = { name: 'John', age: '30' };
  const errors = validateRecord(record, dataset);
  assert.ok(errors.length > 0);
  assert.ok(errors[0].includes('id'));
});

test('fails validation for empty primary key', () => {
  const record: CsvRecord = { id: '', name: 'John', age: '30' };
  const errors = validateRecord(record, dataset);
  assert.ok(errors.length > 0);
});

// Cleanup
if (fs.existsSync(testDir)) {
  const files = fs.readdirSync(testDir);
  files.forEach(file => {
    fs.unlinkSync(path.join(testDir, file));
  });
  fs.rmdirSync(testDir);
}

console.log(`${'-'.repeat(50)}`);
console.log(`Passed: ${passed} ✓`);
if (failed > 0) {
  console.log(`Failed: ${failed} ✗`);
  process.exit(1);
} else {
  console.log('All tests passed! ✓');
}
