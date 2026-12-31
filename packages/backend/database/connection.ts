import initSqlJs from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT_DIR, BACKEND_DIR } from '#lib/paths.js';
import { appConfig } from '#lib/config.js';
import type { DatasetConfig, ColumnDef } from '@zepp/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

type Database = initSqlJs.Database;
type SqlJsStatic = initSqlJs.SqlJsStatic;

let dbInstance: Database | null = null;
let SQL: SqlJsStatic | null = null;

/**
 * Minimal shape needed to create a data table.
 * DatasetConfig satisfies this; tests may pass a subset.
 */
export interface TableDefinition {
  name: string;
  tableName: string;
  description: string;
  columns: ColumnDef[];
}

/**
 * Initialize SQL.js
 */
async function initSQL(): Promise<SqlJsStatic> {
  if (!SQL) {
    SQL = await initSqlJs();
  }
  return SQL;
}

/**
 * Get or create database connection
 */
export async function getDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  const sql = await initSQL();

  const dbPath = path.resolve(ROOT_DIR, appConfig.database.path);

  // Ensure database directory exists
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Load existing database or create new
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    dbInstance = new sql.Database(buffer);
  } else {
    dbInstance = new sql.Database();
  }

  // Enable foreign keys
  dbInstance.run('PRAGMA foreign_keys = ON');

  return dbInstance;
}

/**
 * Save database to file
 */
export async function saveDatabase(): Promise<void> {
  if (!dbInstance) return;

  const dbPath = path.resolve(ROOT_DIR, appConfig.database.path);

  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

/**
 * Initialize database with system schema
 */
export async function initializeDatabase(): Promise<void> {
  const db = await getDatabase();

  // Load and execute system schema (source file lives next to this module's
  // source tree, not inside dist/)
  const systemSchemaPath = path.join(BACKEND_DIR, 'database', 'schema', 'system.sql');
  let systemSchema = fs.readFileSync(systemSchemaPath, 'utf-8');

  // Remove comments
  systemSchema = systemSchema
    .split('\n')
    .filter(line => !line.trim().startsWith('--'))
    .join('\n');

  // Split by semicolon but keep multi-line statements together
  const statements: string[] = [];
  let current = '';

  for (const line of systemSchema.split('\n')) {
    current += line + '\n';
    if (line.trim().endsWith(';')) {
      statements.push(current.trim());
      current = '';
    }
  }

  for (const stmt of statements) {
    if (!stmt || stmt.length < 10) continue;

    try {
      db.run(stmt);
    } catch (error) {
      const message = (error as Error).message;
      // Ignore "already exists" and similar errors
      if (
        !message.includes('already exists') &&
        !message.includes('duplicate') &&
        !message.includes('no such table')
      ) {
        console.warn(`Warning executing statement: ${message}`);
      }
    }
  }

  await saveDatabase();
  console.log('✓ System schema initialized');
}

function quoteIdentifier(name: string): string {
  return name.includes('(') || name.includes('/') ? `"${name}"` : name;
}

/**
 * Create data table from dataset config
 */
export async function createDataTable(dataset: TableDefinition): Promise<void> {
  const db = await getDatabase();

  // Build column definitions
  const columns = dataset.columns.map(col => {
    return `${quoteIdentifier(col.name)} ${col.type}`;
  });

  // Build primary key
  const primaryKeys = dataset.columns
    .filter(col => col.primaryKey)
    .map(col => quoteIdentifier(col.name));

  if (primaryKeys.length > 0) {
    columns.push(`PRIMARY KEY (${primaryKeys.join(', ')})`);
  }

  const sql = `
    CREATE TABLE IF NOT EXISTS ${dataset.tableName} (
      ${columns.join(',\n      ')}
    )
  `;

  db.run(sql);

  // Register dataset
  db.run(
    `
    INSERT OR IGNORE INTO dataset_registry (name, table_name, description, schema_version)
    VALUES (?, ?, ?, ?)
  `,
    [dataset.name, dataset.tableName, dataset.description, '1.0.0']
  );

  await saveDatabase();
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await saveDatabase();
    dbInstance.close();
    dbInstance = null;
  }
}

/**
 * Execute in transaction (simplified for sql.js)
 */
export async function transaction(fn: (db: Database) => void | Promise<void>): Promise<void> {
  const db = await getDatabase();
  db.run('BEGIN TRANSACTION');
  try {
    await fn(db);
    db.run('COMMIT');
  } catch (error) {
    db.run('ROLLBACK');
    throw error;
  }
  await saveDatabase();
}
