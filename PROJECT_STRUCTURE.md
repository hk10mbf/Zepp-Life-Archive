# Zepp Life Archive - Project Structure

## 📂 Directory Layout

```
zepp-life-archive/
│
├── 📄 README.md                    # Main project overview
├── 📄 QUICK_START.md               # 5-minute quick start guide
├── 📄 package.json                 # Dependencies & scripts
├── 📄 .gitignore                   # Git ignore rules
│
├── 📁 config/                      # Configuration files
│   ├── datasets.json               # 11 dataset definitions
│   └── system.sql                  # System tables schema
│
├── 📁 data/                        # Data directory
│   ├── incoming/zepp-life/         # CSV files to import (by dataset)
│   │   ├── ACTIVITY/
│   │   ├── HEARTRATE_AUTO/
│   │   └── ... (11 datasets)
│   ├── database/                   # SQLite database
│   │   └── zepp-life.db           # Main database (45.30 MB)
│   └── exports/                    # Exported files
│       ├── json/                   # JSON exports
│       └── sql/                    # SQL exports
│
├── 📁 src/                         # Source code
│   ├── cli/                        # Command-line tools
│   │   ├── sync.js                # Main sync command
│   │   ├── db-info.js             # Database info
│   │   ├── inspect.js             # Inspect batch/file
│   │   └── export.js              # Export command
│   ├── core/                       # Core modules
│   │   ├── hasher.js              # SHA-256 hashing
│   │   ├── parser.js              # CSV parsing
│   │   ├── scanner.js             # File scanning
│   │   └── logger.js              # Logging utility
│   ├── database/                   # Database layer
│   │   ├── connection.js          # sql.js connection
│   │   └── repositories/          # Data access
│   │       ├── batch-repository.js
│   │       ├── file-repository.js
│   │       └── conflict-repository.js
│   ├── importers/                  # Import logic
│   │   └── import-manager.js      # Main import manager
│   └── exporters/                  # Export logic
│       ├── json-exporter.js       # JSON export
│       └── sql-exporter.js        # SQL export
│
├── 📁 tests/                       # Test suites (31 tests)
│   ├── core/
│   │   ├── hasher.test.js         # 8 tests
│   │   └── parser.test.js         # 7 tests
│   ├── database/
│   │   └── connection.test.js     # 6 tests
│   ├── integration/
│   │   └── real-data.test.js      # 10 tests
│   └── run-tests.js               # Custom test runner
│
└── 📁 docs/                        # Documentation
    ├── 📄 README.md                # Docs overview
    ├── architecture/               # Architecture docs
    │   ├── suggest-from-chatGPT.md # Original architecture (ChatGPT)
    │   └── INDEX.md                # System overview
    ├── implementation/             # Implementation docs
    │   ├── README-NEW.md           # Full implementation guide
    │   ├── IMPLEMENTATION_STATUS.md # Phase-by-phase status
    │   ├── FINAL_REPORT.md         # Final report
    │   └── SUMMARY.md              # Project summary
    └── testing/                    # Testing docs
        ├── TESTS_COMPLETE.md       # Test overview & philosophy
        ├── TEST_SUMMARY.md         # Test results summary
        ├── TEST_RESULTS.md         # Detailed test docs
        └── VERIFICATION_COMPLETE.md # Verification checklist
```

## 📄 Key Files

### Root Level
- **README.md** - Main entry point, quick overview
- **QUICK_START.md** - Get started in 5 minutes
- **package.json** - npm scripts and dependencies

### Configuration
- **config/datasets.json** - Dataset definitions (11 datasets)
- **config/system.sql** - System tables schema (7 tables)

### Source Code
- **src/cli/sync.js** - Main import command
- **src/core/hasher.js** - SHA-256 file tracking
- **src/core/parser.js** - CSV parsing with BOM support
- **src/database/connection.js** - sql.js database wrapper
- **src/importers/import-manager.js** - Import orchestration

### Tests
- **tests/run-tests.js** - Custom test runner (zero deps)
- **tests/core/*.test.js** - Unit tests (15 tests)
- **tests/database/*.test.js** - Database tests (6 tests)
- **tests/integration/*.test.js** - Integration tests (10 tests)

### Documentation

#### Architecture
- **docs/architecture/suggest-from-chatGPT.md** - Original design from ChatGPT
- **docs/architecture/INDEX.md** - System architecture overview

#### Implementation
- **docs/implementation/README-NEW.md** - Complete implementation guide
- **docs/implementation/FINAL_REPORT.md** - Final implementation report
- **docs/implementation/IMPLEMENTATION_STATUS.md** - Phase tracking

#### Testing
- **docs/testing/TESTS_COMPLETE.md** - Test philosophy & results
- **docs/testing/TEST_SUMMARY.md** - Quick test summary
- **docs/testing/VERIFICATION_COMPLETE.md** - Verification checklist

## 🗂️ Data Flow

```
CSV Files (data/incoming/)
    ↓
Scanner (src/core/scanner.js)
    ↓
Parser (src/core/parser.js)
    ↓
Hasher (src/core/hasher.js) → SHA-256 check
    ↓
Import Manager (src/importers/import-manager.js)
    ↓
Database (data/database/zepp-life.db)
    ↓
Export (src/exporters/) → JSON/SQL (data/exports/)
```

## 📊 Database Tables

### System Tables (7)
1. `schema_migrations` - Schema version tracking
2. `import_batches` - Import batch history
3. `imported_files` - SHA-256 file tracking
4. `import_conflicts` - Conflict detection
5. `import_errors` - Error logging
6. `dataset_registry` - Dataset metadata
7. `dataset_import_summary` - Import statistics

### Data Tables (11)
1. `activity` - Daily activity (2,189 records)
2. `activity_minute` - Per-minute steps (55,846 records)
3. `activity_stage` - Activity segments (3,630 records)
4. `body` - Body measurements (10 records)
5. `heartrate` - Manual HR (31 records)
6. `heartrate_auto` - Auto HR (568,979 records) ⭐
7. `sleep` - Daily sleep (2,189 records)
8. `sleep_minute` - Sleep stages (205,130 records)
9. `sport` - Sport sessions (12 records)
10. `user` - User profile (1 record)

**Total: 838,017 records**

## 🛠️ npm Scripts

```json
{
  "sync": "node src/cli/sync.js",
  "db:info": "node src/cli/db-info.js",
  "inspect": "node src/cli/inspect.js",
  "export": "node src/cli/export.js",
  "test": "node tests/run-tests.js"
}
```

## 📏 Code Stats

- **Source files:** 26 JavaScript files
- **Test files:** 5 test suites (31 tests)
- **Config files:** 2 (datasets.json, system.sql)
- **Documentation:** 11 markdown files
- **Total LOC:** ~3,000 lines

## 🎯 Entry Points

| Use Case | Entry Point |
|----------|-------------|
| **Import data** | `npm run sync` → `src/cli/sync.js` |
| **View stats** | `npm run db:info` → `src/cli/db-info.js` |
| **Export data** | `npm run export` → `src/cli/export.js` |
| **Run tests** | `npm test` → `tests/run-tests.js` |
| **Learn architecture** | `docs/architecture/suggest-from-chatGPT.md` |
| **Implementation guide** | `docs/implementation/README-NEW.md` |

## 🔍 Find Things Quickly

```bash
# Find all tests
find tests -name "*.test.js"

# Find all source files
find src -name "*.js"

# Find all docs
find docs -name "*.md"

# View project structure
ls -R

# Count lines of code
find src -name "*.js" | xargs wc -l
```

## 📚 Documentation Reading Order

1. **Quick Start:** `QUICK_START.md`
2. **Architecture:** `docs/architecture/suggest-from-chatGPT.md`
3. **Implementation:** `docs/implementation/README-NEW.md`
4. **Testing:** `docs/testing/TESTS_COMPLETE.md`
5. **Final Report:** `docs/implementation/FINAL_REPORT.md`

---

**Last updated:** December 31, 2026
