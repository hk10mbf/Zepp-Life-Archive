import fs from 'node:fs';
import path from 'node:path';
import { CONFIG_DIR } from '#lib/paths.js';
import type { DatasetsConfigFile } from '@zepp/core';

export interface DatabaseConfig {
  path: string;
  options?: { verbose?: boolean };
}

export interface PathsConfig {
  incoming: string;
  database: string;
  exports: {
    json: string;
    sql: string;
  };
  staging?: string;
  backups?: string;
}

export interface AppConfig {
  database: DatabaseConfig;
  paths: PathsConfig;
  import?: {
    batchSize?: number;
    enableValidation?: boolean;
    enableConflictTracking?: boolean;
  };
  export?: {
    includeSystemTables?: boolean;
    prettyJson?: boolean;
  };
  logging?: {
    level?: string;
    file?: string;
  };
}

function loadJsonConfig<T>(filename: string): T {
  const filepath = path.join(CONFIG_DIR, filename);
  return JSON.parse(fs.readFileSync(filepath, 'utf-8')) as T;
}

/** config/default.json */
export const appConfig = loadJsonConfig<AppConfig>('default.json');

/** config/datasets.json — shape auto-generated from the JSON itself */
export const datasetsConfig = loadJsonConfig<DatasetsConfigFile>('datasets.json');
