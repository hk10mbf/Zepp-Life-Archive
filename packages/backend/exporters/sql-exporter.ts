import fs from 'node:fs';
import path from 'node:path';
import { getDatabase } from '#database/connection.js';
import { resultsToArray } from '#database/query-utils.js';
import type { DbRecord, QueryExecResult } from '#database/query-utils.js';
import type { DatasetConfig } from '@zepp/core';
import type { ExportResult } from '#exporters/json-exporter.js';

function quoteIdentifier(name: string): string {
  return name.includes('(') || name.includes('/') ? `"${name}"` : name;
}

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) {
    return 'NULL';
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return "'" + String(value).replace(/'/g, "''") + "'";
}

function columnNames(dataset: DatasetConfig): string {
  return dataset.columns.map(col => quoteIdentifier(col.name)).join(', ');
}

function insertStatements(dataset: DatasetConfig, records: DbRecord[]): string {
  if (records.length === 0) return '';

  let sql = `-- Data (${records.length} records)\n`;
  const cols = columnNames(dataset);

  for (const record of records) {
    const values = dataset.columns
      .map(col => sqlLiteral(record[col.name]))
      .join(', ');

    sql += `INSERT OR IGNORE INTO ${dataset.tableName} (${cols}) VALUES (${values});\n`;
  }

  return sql;
}

/**
 * Export table to SQL
 */
export async function exportTableToSQL(
  dataset: DatasetConfig,
  outputPath: string
): Promise<number> {
  const db = await getDatabase();

  let sql = `-- Table: ${dataset.tableName}\n`;
  sql += `-- Description: ${dataset.description}\n`;
  sql += `-- Exported: ${new Date().toISOString()}\n\n`;

  // CREATE TABLE statement
  const columns = dataset.columns.map(col => {
    return `  ${quoteIdentifier(col.name)} ${col.type}`;
  });

  const primaryKeys = dataset.columns
    .filter(col => col.primaryKey)
    .map(col => quoteIdentifier(col.name));

  if (primaryKeys.length > 0) {
    columns.push(`  PRIMARY KEY (${primaryKeys.join(', ')})`);
  }

  sql += `CREATE TABLE IF NOT EXISTS ${dataset.tableName} (\n`;
  sql += columns.join(',\n');
  sql += '\n);\n\n';

  // INSERT statements
  const result = db.exec(`SELECT * FROM ${dataset.tableName}`);
  const records = resultsToArray(result as QueryExecResult[]);

  sql += insertStatements(dataset, records);

  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(outputPath, sql, 'utf-8');

  return records.length;
}

/**
 * Export all data tables to SQL
 */
export async function exportAllToSQL(
  outputDir: string,
  datasets: DatasetConfig[]
): Promise<Record<string, ExportResult>> {
  const results: Record<string, ExportResult> = {};

  for (const dataset of datasets) {
    const outputPath = path.join(outputDir, `${dataset.tableName}.sql`);

    try {
      const count = await exportTableToSQL(dataset, outputPath);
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

/**
 * Export all to single SQL file
 */
export async function exportAllToSingleSQL(
  outputPath: string,
  datasets: DatasetConfig[]
): Promise<number> {
  const db = await getDatabase();

  let sql = `-- Zepp Life Health Data Export\n`;
  sql += `-- Generated: ${new Date().toISOString()}\n`;
  sql += `-- Source: Zepp Life Archive Database\n\n`;

  sql += `-- ==========================================\n`;
  sql += `-- CREATE TABLES\n`;
  sql += `-- ==========================================\n\n`;

  // CREATE TABLE statements
  for (const dataset of datasets) {
    const columns = dataset.columns.map(col => {
      return `  ${quoteIdentifier(col.name)} ${col.type}`;
    });

    const primaryKeys = dataset.columns
      .filter(col => col.primaryKey)
      .map(col => quoteIdentifier(col.name));

    if (primaryKeys.length > 0) {
      columns.push(`  PRIMARY KEY (${primaryKeys.join(', ')})`);
    }

    sql += `-- ${dataset.description}\n`;
    sql += `CREATE TABLE IF NOT EXISTS ${dataset.tableName} (\n`;
    sql += columns.join(',\n');
    sql += '\n);\n\n';
  }

  sql += `-- ==========================================\n`;
  sql += `-- INSERT DATA\n`;
  sql += `-- ==========================================\n\n`;

  let totalRecords = 0;

  // INSERT statements
  for (const dataset of datasets) {
    const result = db.exec(`SELECT * FROM ${dataset.tableName}`);
    const records = resultsToArray(result as QueryExecResult[]);

    if (records.length === 0) {
      continue;
    }

    totalRecords += records.length;

    sql += `-- Dataset: ${dataset.name} (${records.length} records)\n`;
    sql += insertStatements(dataset, records);
    sql += '\n';
  }

  // Ensure directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(outputPath, sql, 'utf-8');

  return totalRecords;
}
