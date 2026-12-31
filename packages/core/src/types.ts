/**
 * Shared types for Zepp Life Archive
 *
 * Dataset/column config types are auto-generated from config/datasets.json
 * via quicktype — see packages/core/src/datasets.config.ts
 */

import type {
  Dataset as GeneratedDataset,
  Column as GeneratedColumn,
  DatasetsConfigFile as GeneratedDatasetsConfigFile,
} from './datasets.config.js';

export type { GeneratedDatasetsConfigFile };

/** Dataset configuration (one entry of config/datasets.json) */
export type DatasetConfig = GeneratedDataset;

/** Column definition inside a dataset config */
export type ColumnDef = GeneratedColumn;

/** A single CSV record: column name -> cell value */
export type CsvRecord = Record<string, string | number | null>;

/** File discovered by the scanner */
export interface ScannedFile {
  filename: string;
  filepath: string;
  size: number;
  mtime: Date;
}

/** Result of importing a single file */
export interface FileImportResult {
  /** true when the whole file was skipped (e.g. already imported) */
  fileSkipped?: boolean;
  reason?: string;
  hash?: string;
  error?: boolean;
  message?: string;
  imported?: number;
  /** number of records skipped (duplicates, validation errors) */
  skippedRecords?: number;
  conflicts?: number;
  total?: number;
  fileId?: number | null;
}

/** Aggregated stats for a dataset import */
export interface DatasetImportStats {
  filesProcessed: number;
  filesSkipped: number;
  recordsImported: number;
  recordsSkipped: number;
  conflicts: number;
}
