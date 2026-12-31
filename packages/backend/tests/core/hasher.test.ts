import { sha256, sha256File, recordFingerprint, naturalKeyHash } from '@zepp/core';
import type { CsvRecord } from '@zepp/core';

console.log('Testing Hasher module...\n');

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

function assertEqual(actual: unknown, expected: unknown, message?: string): void {
  if (actual !== expected) {
    throw new Error(message || `Expected ${expected}, got ${actual}`);
  }
}

function assertNotEqual(actual: unknown, expected: unknown, message?: string): void {
  if (actual === expected) {
    throw new Error(message || `Expected values to be different`);
  }
}

function assertMatch(actual: string, pattern: RegExp, message?: string): void {
  if (!pattern.test(actual)) {
    throw new Error(message || `Expected ${actual} to match ${pattern}`);
  }
}

// Tests
console.log('sha256():');
test('generates consistent hash for same string', () => {
  const hash1 = sha256('test');
  const hash2 = sha256('test');
  assertEqual(hash1, hash2);
});

test('generates different hashes for different strings', () => {
  const hash1 = sha256('test1');
  const hash2 = sha256('test2');
  assertNotEqual(hash1, hash2);
});

test('returns 64-character hex string', () => {
  const hash = sha256('test');
  assertEqual(hash.length, 64);
  assertMatch(hash, /^[0-9a-f]{64}$/);
});

console.log('\nsha256File():');
test('hashes file contents', () => {
  const hash = sha256File(`${process.cwd()}/package.json`);
  assertEqual(hash.length, 64);
});

console.log('\nrecordFingerprint():');
test('generates same fingerprint for same record', () => {
  const record: CsvRecord = { name: 'John', age: 30, city: 'NYC' };
  const fp1 = recordFingerprint(record);
  const fp2 = recordFingerprint(record);
  assertEqual(fp1, fp2);
});

test('generates same fingerprint regardless of key order', () => {
  const record1: CsvRecord = { name: 'John', age: 30, city: 'NYC' };
  const record2: CsvRecord = { city: 'NYC', age: 30, name: 'John' };
  const fp1 = recordFingerprint(record1);
  const fp2 = recordFingerprint(record2);
  assertEqual(fp1, fp2);
});

test('generates different fingerprint for different values', () => {
  const record1: CsvRecord = { name: 'John', age: 30 };
  const record2: CsvRecord = { name: 'John', age: 31 };
  const fp1 = recordFingerprint(record1);
  const fp2 = recordFingerprint(record2);
  assertNotEqual(fp1, fp2);
});

console.log('\nnaturalKeyHash():');
test('generates hash from specified keys', () => {
  const record: CsvRecord = { id: 1, name: 'John', age: 30 };
  const hash = naturalKeyHash(record, ['id', 'name']);
  assertEqual(hash.length, 64);
});

test('generates same hash for same key values', () => {
  const record1: CsvRecord = { id: 1, name: 'John', age: 30 };
  const record2: CsvRecord = { id: 1, name: 'John', age: 40 };
  const hash1 = naturalKeyHash(record1, ['id', 'name']);
  const hash2 = naturalKeyHash(record2, ['id', 'name']);
  assertEqual(hash1, hash2);
});

// Summary
console.log(`\n${'─'.repeat(50)}`);
console.log(`Passed: ${passed} ✓`);
if (failed > 0) {
  console.log(`Failed: ${failed} ✗`);
  process.exit(1);
} else {
  console.log('All tests passed! ✓');
}
