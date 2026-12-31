import crypto from 'node:crypto';
import fs from 'node:fs';
import type { CsvRecord } from './types.js';

/**
 * Calculate SHA-256 hash of a string
 */
export function sha256(value: string): string {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
}

/**
 * Calculate SHA-256 hash of a file
 */
export function sha256File(filepath: string): string {
  const content = fs.readFileSync(filepath);
  return crypto
    .createHash('sha256')
    .update(content)
    .digest('hex');
}

/**
 * Calculate fingerprint of a record (canonical JSON)
 */
export function recordFingerprint(record: CsvRecord): string {
  // Sort keys and create canonical representation
  const canonical = JSON.stringify(
    Object.fromEntries(
      Object.keys(record)
        .sort()
        .map(key => [key, record[key]])
    )
  );

  return sha256(canonical);
}

/**
 * Calculate natural key hash from record
 */
export function naturalKeyHash(record: CsvRecord, keyColumns: string[]): string {
  const keyValues = keyColumns
    .map(col => String(record[col] ?? ''))
    .join('||');

  return sha256(keyValues);
}
