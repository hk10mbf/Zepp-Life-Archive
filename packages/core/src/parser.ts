import fs from 'node:fs';
import { parse } from 'csv-parse/sync';
import type { CsvRecord, ColumnDef } from './types.js';

/**
 * Parse CSV file
 */
export function parseCSV(filepath: string): CsvRecord[] {
  let content = fs.readFileSync(filepath, 'utf-8');

  // Remove BOM if present
  if (content.charCodeAt(0) === 0xfeff) {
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
      bom: true,
    });

    return records as CsvRecord[];
  } catch (error) {
    throw new Error(`Failed to parse CSV: ${(error as Error).message}`, { cause: error });
  }
}

/**
 * Validate record against dataset schema
 */
export function validateRecord(record: CsvRecord, dataset: { columns: ColumnDef[] }): string[] {
  const errors: string[] = [];

  // Check required columns
  for (const col of dataset.columns) {
    if (col.primaryKey && !record[col.name]) {
      errors.push(`Missing required field: ${col.name}`);
    }
  }

  return errors;
}
