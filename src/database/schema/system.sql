-- System Tables for Zepp Life Archive
-- Quản lý pipeline và tracking

-- ============================================
-- 1. Schema Migrations
-- ============================================
CREATE TABLE IF NOT EXISTS schema_migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version TEXT NOT NULL UNIQUE,
    applied_at TEXT NOT NULL DEFAULT (datetime('now')),
    description TEXT
);

-- ============================================
-- 2. Import Batches
-- ============================================
CREATE TABLE IF NOT EXISTS import_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    started_at TEXT NOT NULL,
    completed_at TEXT,
    
    status TEXT NOT NULL CHECK(status IN ('running', 'completed', 'failed', 'aborted')),
    
    files_scanned INTEGER DEFAULT 0,
    files_processed INTEGER DEFAULT 0,
    files_skipped INTEGER DEFAULT 0,
    files_failed INTEGER DEFAULT 0,
    
    records_inserted INTEGER DEFAULT 0,
    records_skipped INTEGER DEFAULT 0,
    records_conflicted INTEGER DEFAULT 0,
    
    error_message TEXT,
    
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_import_batches_status ON import_batches(status);
CREATE INDEX IF NOT EXISTS idx_import_batches_started_at ON import_batches(started_at);

-- ============================================
-- 3. Imported Files
-- ============================================
CREATE TABLE IF NOT EXISTS imported_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    dataset TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    
    sha256 TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    
    records_total INTEGER DEFAULT 0,
    records_imported INTEGER DEFAULT 0,
    records_skipped INTEGER DEFAULT 0,
    
    imported_at TEXT NOT NULL,
    batch_id INTEGER,
    
    status TEXT NOT NULL CHECK(status IN ('processing', 'completed', 'failed')),
    error_message TEXT,
    
    FOREIGN KEY (batch_id) REFERENCES import_batches(id),
    UNIQUE(dataset, sha256)
);

CREATE INDEX IF NOT EXISTS idx_imported_files_dataset ON imported_files(dataset);
CREATE INDEX IF NOT EXISTS idx_imported_files_sha256 ON imported_files(sha256);
CREATE INDEX IF NOT EXISTS idx_imported_files_batch_id ON imported_files(batch_id);

-- ============================================
-- 4. Import Errors
-- ============================================
CREATE TABLE IF NOT EXISTS import_errors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    batch_id INTEGER,
    file_id INTEGER,
    
    dataset TEXT NOT NULL,
    filename TEXT,
    
    error_type TEXT NOT NULL,
    error_message TEXT NOT NULL,
    error_detail TEXT,
    
    record_data TEXT,
    line_number INTEGER,
    
    occurred_at TEXT NOT NULL DEFAULT (datetime('now')),
    
    FOREIGN KEY (batch_id) REFERENCES import_batches(id),
    FOREIGN KEY (file_id) REFERENCES imported_files(id)
);

CREATE INDEX IF NOT EXISTS idx_import_errors_batch_id ON import_errors(batch_id);
CREATE INDEX IF NOT EXISTS idx_import_errors_dataset ON import_errors(dataset);
CREATE INDEX IF NOT EXISTS idx_import_errors_type ON import_errors(error_type);

-- ============================================
-- 5. Import Conflicts
-- ============================================
CREATE TABLE IF NOT EXISTS import_conflicts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    batch_id INTEGER,
    file_id INTEGER,
    
    dataset TEXT NOT NULL,
    table_name TEXT NOT NULL,
    
    natural_key TEXT NOT NULL,
    record_fingerprint TEXT NOT NULL,
    
    existing_data TEXT NOT NULL,
    new_data TEXT NOT NULL,
    
    conflict_type TEXT NOT NULL CHECK(conflict_type IN ('duplicate', 'modified', 'unknown')),
    
    detected_at TEXT NOT NULL DEFAULT (datetime('now')),
    resolved BOOLEAN DEFAULT 0,
    resolution TEXT,
    
    FOREIGN KEY (batch_id) REFERENCES import_batches(id),
    FOREIGN KEY (file_id) REFERENCES imported_files(id)
);

CREATE INDEX IF NOT EXISTS idx_import_conflicts_batch_id ON import_conflicts(batch_id);
CREATE INDEX IF NOT EXISTS idx_import_conflicts_dataset ON import_conflicts(dataset);
CREATE INDEX IF NOT EXISTS idx_import_conflicts_resolved ON import_conflicts(resolved);

-- ============================================
-- 6. Dataset Registry
-- ============================================
CREATE TABLE IF NOT EXISTS dataset_registry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    name TEXT NOT NULL UNIQUE,
    table_name TEXT NOT NULL UNIQUE,
    description TEXT,
    
    total_records INTEGER DEFAULT 0,
    last_import_at TEXT,
    
    schema_version TEXT,
    
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dataset_registry_name ON dataset_registry(name);

-- ============================================
-- 7. Record Fingerprints (Optional - for extra safety)
-- ============================================
CREATE TABLE IF NOT EXISTS record_fingerprints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    dataset TEXT NOT NULL,
    natural_key TEXT NOT NULL,
    fingerprint TEXT NOT NULL,
    
    first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
    
    UNIQUE(dataset, natural_key)
);

CREATE INDEX IF NOT EXISTS idx_record_fingerprints_dataset ON record_fingerprints(dataset);
CREATE INDEX IF NOT EXISTS idx_record_fingerprints_fingerprint ON record_fingerprints(fingerprint);

-- ============================================
-- Initialize schema_migrations
-- ============================================
INSERT OR IGNORE INTO schema_migrations (version, description) 
VALUES ('1.0.0', 'Initial system tables');
