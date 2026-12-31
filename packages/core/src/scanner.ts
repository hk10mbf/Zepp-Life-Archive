import fs from 'node:fs';
import path from 'node:path';
import type { DatasetConfig, ScannedFile } from './types.js';

/**
 * Scan for CSV files in a dataset folder
 */
export function scanDatasetFolder(basePath: string, datasetFolder: string): ScannedFile[] {
  const folderPath = path.join(basePath, datasetFolder);

  if (!fs.existsSync(folderPath)) {
    return [];
  }

  const files = fs
    .readdirSync(folderPath)
    .filter((file) => file.endsWith('.csv'))
    .map((file) => {
      const filepath = path.join(folderPath, file);
      const stats = fs.statSync(filepath);
      return {
        filename: file,
        filepath,
        size: stats.size,
        mtime: stats.mtime,
      };
    });

  return files;
}

/**
 * Scan all datasets
 */
export function scanAllDatasets(
  basePath: string,
  datasets: DatasetConfig[]
): Record<string, ScannedFile[]> {
  const results: Record<string, ScannedFile[]> = {};

  for (const dataset of datasets) {
    results[dataset.name] = scanDatasetFolder(basePath, dataset.folder);
  }

  return results;
}

/**
 * Check if file exists
 */
export function fileExists(filepath: string): boolean {
  return fs.existsSync(filepath);
}

/**
 * Get file stats
 */
export function getFileStats(filepath: string): { size: number; mtime: Date; ctime: Date } {
  const stats = fs.statSync(filepath);
  return {
    size: stats.size,
    mtime: stats.mtime,
    ctime: stats.ctime,
  };
}
