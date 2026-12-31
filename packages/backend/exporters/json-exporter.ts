import fs from 'node:fs';
import path from 'node:path';
import { getDatabase } from '#database/connection.js';
import { resultsToArray } from '#database/query-utils.js';
import type { DbRecord } from '#database/query-utils.js';
import type { DatasetConfig } from '@zepp/core';

export interface ExportResult {
  success: boolean;
  records?: number;
  path?: string;
  error?: string;
}

/**
 * Export table to JSON
 */
export async function exportTableToJSON(
  tableName: string,
  outputPath: string,
  pretty = true
): Promise<number> {
  const db = await getDatabase();

  const result = db.exec(`SELECT * FROM ${tableName}`);
  const records: DbRecord[] = resultsToArray(result);

  const json = pretty
    ? JSON.stringify(records, null, 2)
    : JSON.stringify(records);

  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(outputPath, json, 'utf-8');

  return records.length;
}

/**
 * Export all data tables to JSON
 */
export async function exportAllToJSON(
  outputDir: string,
  datasets: DatasetConfig[],
  pretty = true
): Promise<Record<string, ExportResult>> {
  const results: Record<string, ExportResult> = {};

  for (const dataset of datasets) {
    const outputPath = path.join(outputDir, `${dataset.tableName}.json`);

    try {
      const count = await exportTableToJSON(dataset.tableName, outputPath, pretty);
      results[dataset.tableName] = {
        success: true,
        records: count,
        path: outputPath
      };
    } catch (error) {
      results[dataset.tableName] = {
        success: false,
        error: (error as Error).message
      };
    }
  }

  return results;
}
