const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const paths = require('../lib/paths');

let dbInstance = null;
let SQL = null;

/**
 * Initialize SQL.js
 */
async function initSQL() {
  if (!SQL) {
    SQL = await initSqlJs();
  }
  return SQL;
}

/**
 * Get or create database connection
 */
async function getDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  await initSQL();
  
  const config = require(path.join(paths.CONFIG_DIR, 'default.json'));
  const dbPath = path.resolve(paths.ROOT_DIR, config.database.path);
  
  // Ensure database directory exists
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Load existing database or create new
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    dbInstance = new SQL.Database(buffer);
  } else {
    dbInstance = new SQL.Database();
  }
  
  // Enable foreign keys
  dbInstance.run('PRAGMA foreign_keys = ON');
  
  return dbInstance;
}

/**
 * Save database to file
 */
async function saveDatabase() {
  if (!dbInstance) return;
  
  const config = require(path.join(paths.CONFIG_DIR, 'default.json'));
  const dbPath = path.resolve(paths.ROOT_DIR, config.database.path);
  
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

/**
 * Initialize database with system schema
 */
async function initializeDatabase() {
  const db = await getDatabase();
  
  // Load and execute system schema
  const systemSchemaPath = path.join(__dirname, 'schema', 'system.sql');
  let systemSchema = fs.readFileSync(systemSchemaPath, 'utf-8');
  
  // Remove comments
  systemSchema = systemSchema
    .split('\n')
    .filter(line => !line.trim().startsWith('--'))
    .join('\n');
  
  // Split by semicolon but keep multi-line statements together
  const statements = [];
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
      // Ignore "already exists" and similar errors
      if (!error.message.includes('already exists') && 
          !error.message.includes('duplicate') &&
          !error.message.includes('no such table')) {
        console.warn(`Warning executing statement: ${error.message}`);
      }
    }
  }
  
  await saveDatabase();
  console.log('✓ System schema initialized');
}

/**
 * Create data table from dataset config
 */
async function createDataTable(dataset) {
  const db = await getDatabase();
  
  // Build column definitions
  const columns = dataset.columns.map(col => {
    let def = `${col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name} ${col.type}`;
    return def;
  });
  
  // Build primary key
  const primaryKeys = dataset.columns
    .filter(col => col.primaryKey)
    .map(col => col.name.includes('(') || col.name.includes('/') ? `"${col.name}"` : col.name);
  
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
  db.run(`
    INSERT OR IGNORE INTO dataset_registry (name, table_name, description, schema_version)
    VALUES (?, ?, ?, ?)
  `, [dataset.name, dataset.tableName, dataset.description, '1.0.0']);
  
  await saveDatabase();
}

/**
 * Close database connection
 */
async function closeDatabase() {
  if (dbInstance) {
    await saveDatabase();
    dbInstance.close();
    dbInstance = null;
  }
}

/**
 * Execute in transaction (simplified for sql.js)
 */
async function transaction(fn) {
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

module.exports = {
  getDatabase,
  saveDatabase,
  initializeDatabase,
  createDataTable,
  closeDatabase,
  transaction
};
