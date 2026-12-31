# Zepp Life Archive

Convert và quản lý dữ liệu health từ Zepp Life app thành SQLite database với **append-only architecture**, SHA-256 tracking, và incremental sync.

## ✨ Features

- ✅ **Incremental sync** - Chỉ import files mới
- ✅ **SHA-256 tracking** - Tự động detect duplicates
- ✅ **Conflict detection** - Append-only với conflict logging
- ✅ **Batch history** - Track tất cả import batches
- ✅ **11 datasets** - Activity, Sleep, Heart Rate, Body, Sport...
- ✅ **Export tools** - JSON và SQL format
- ✅ **Web Dashboard** - React + TypeScript UI với charts và visualizations 🎨
- ✅ **TypeScript** - Full-stack typed monorepo (core/backend compile `tsc` → `dist/`)

## 🚀 Quick Start

### CLI Usage
```bash
# 1. Install dependencies (Yarn workspaces)
yarn install

# 2. Copy CSV files vào data/incoming/zepp-life/[DATASET]/

# 3. Run sync
yarn sync

# 4. View database info
yarn db:info
```

### Web Dashboard (NEW! 🎨)
```bash
# Start both backend + frontend
yarn dev

# Or separately:
# Terminal 1: Backend
yarn server

# Terminal 2: Frontend
yarn frontend

# Open browser
# → http://localhost:5173
```

**Chi tiết:** [docs/guides/QUICK_START.md](docs/guides/QUICK_START.md) | [docs/migration/MONOREPO_COMPLETE.md](docs/migration/MONOREPO_COMPLETE.md)

## 📊 Current Status

✅ **838,017 records** imported  
✅ **11 datasets** configured  
✅ **45.30 MB** database  
✅ **31/31 tests** passed  
✅ **Production ready**

## 📚 Documentation

### 🚀 Getting Started
- **[Quick Start Guide](docs/guides/QUICK_START.md)** - Bắt đầu ngay trong 5 phút
- **[Frontend Guide](docs/guides/FRONTEND_GUIDE.md)** - Sử dụng React dashboard
- **[API Reference](docs/guides/API_GUIDE.md)** - Chi tiết 11 endpoints

### 🔄 Migration History
- **[Monorepo Migration](docs/migration/)** - Chi tiết quá trình migrate sang Yarn workspaces
- **[Testing Complete](docs/migration/TESTING_COMPLETE.md)** - 31/31 tests passed ✅

### 📖 Project Info
- **[Organization](docs/ORGANIZATION.md)** - Project organization
- **[Structure](docs/PROJECT_STRUCTURE.md)** - Code structure details

### 📂 Full Documentation
Browse all docs: **[docs/](docs/)** | [docs/README.md](docs/README.md)

## 📂 Project Structure

```
zepp-life-archive/                # Monorepo root
├── node_modules/                 # Shared dependencies (Yarn workspaces)
├── packages/
│   ├── backend/                  # Backend package
│   │   ├── server/              # Express API
│   │   ├── cli/                 # CLI tools
│   │   ├── database/            # Database layer
│   │   ├── importers/           # Import logic
│   │   ├── exporters/           # Export tools
│   │   └── tests/               # Backend tests
│   ├── frontend/                 # Frontend package (React + TS)
│   │   ├── src/                 # React app (.tsx)
│   │   └── vite.config.ts
│   └── core/                     # Shared utilities + types
│       └── src/                 # hasher, parser, scanner, types
├── config/                       # Shared configuration
├── data/
│   ├── incoming/                # CSV files to import
│   ├── database/                # SQLite database
│   └── exports/                 # Exported data
├── docs/                        # Documentation
├── package.json                 # Root workspace
├── yarn.lock                    # Dependency pinning
└── README.md
```

## 🛠️ Commands

### CLI Commands (Yarn Workspaces)
```bash
yarn sync            # Incremental sync (import new files)
yarn db:info         # Show database statistics
yarn inspect         # Inspect specific batch/file
yarn export          # Export to JSON/SQL
yarn test            # Run backend test suite
yarn test:frontend   # Run frontend unit tests (vitest)
```

### Build & Quality Commands
```bash
yarn build           # Build all: core → backend (tsc) → frontend (vite)
yarn build:backend   # Build core + backend only
yarn typecheck       # Type-check everything
yarn lint            # ESLint (typescript-eslint + react-hooks)
yarn format          # Prettier format
yarn format:check    # Prettier check (CI)
```

### Web UI Commands
```bash
yarn dev             # Start both backend + frontend 🎉
yarn server          # Start backend API only (port 3000)
yarn frontend        # Start frontend only (port 5173)
yarn build           # Build frontend for production
```

### Workspace Commands
```bash
# Install to specific package
yarn workspace @zepp/frontend add recharts
yarn workspace @zepp/backend add express

# Run command in workspace
yarn workspace @zepp/backend test
```

**Web UI:** http://localhost:5173 (after `yarn dev`)

## 🧪 Testing

```
✓ core/hasher.test.ts           8 tests
✓ core/parser.test.ts           7 tests
✓ database/connection.test.ts   6 tests
✓ integration/real-data.test.ts 10 tests

Backend total: 31/31 passed ✅
Frontend: src/utils/dates.test.ts — 6 tests (vitest) ✅
```

**Details:** [docs/testing/TESTS_COMPLETE.md](docs/testing/TESTS_COMPLETE.md)

## 🏗️ Architecture

**Yarn workspaces monorepo, TypeScript end-to-end:**

- `packages/core` — shared hashing/parsing/scanning + types, compiled `tsc` → `dist/`
- `packages/backend` — Express API + CLI + sql.js database layer, compiled `tsc` → `dist/` (ESM, `#`-prefixed import aliases)
- `packages/frontend` — React + Vite dashboard, `@` → `src` alias, lazy-loaded pages

**Append-only Data Pipeline** với:
- SHA-256 file tracking
- Natural key validation
- Conflict detection
- Batch tracking
- System tables (7 tables)
- Data tables (11 datasets)

**Chi tiết:** [docs/architecture/suggest-from-chatGPT.md](docs/architecture/suggest-from-chatGPT.md)

## 📦 Tech Stack

- **TypeScript 5.9** - Toàn bộ codebase
- **Node.js ≥22** - Runtime (ESM)
- **sql.js** - SQLite (pure JavaScript)
- **Express + cors** - REST API (13 endpoints)
- **React 18 + Vite 5 + Recharts** - Dashboard UI
- **csv-parse** - CSV parsing với BOM support
- **Vitest** - Frontend unit tests
- **ESLint + Prettier** - Lint & format (xem `eslint.config.mjs`, `.prettierrc`)

## 📈 Performance

- **Import speed:** ~5,500 records/second
- **Total time:** 2.5 minutes for 838k records
- **Memory:** ~100 MB peak
- **Database:** 45.30 MB (compressed)

## 🎯 Datasets

11 datasets supported:

| Dataset | Records | Description |
|---------|---------|-------------|
| HEARTRATE_AUTO | 568,979 | Automatic heart rate measurements ⭐ |
| SLEEP_MINUTE | 205,130 | Sleep stage per minute |
| ACTIVITY_MINUTE | 55,846 | Steps per minute |
| ACTIVITY_STAGE | 3,630 | Activity segments |
| SLEEP | 2,189 | Daily sleep summary |
| ACTIVITY | 2,189 | Daily activity summary |
| HEARTRATE | 31 | Manual heart rate |
| SPORT | 12 | Sport sessions |
| BODY | 10 | Body measurements |
| USER | 1 | User profile |

**Total: 838,017 records**

## 🔮 Future (Optional)

- ⏸️ **Phase 5:** Encryption & backup
- ⏸️ **Phase 6:** GitHub integration

**Current system is production-ready.**

## 📝 Notes

- **BOM Handling:** Automatic UTF-8 BOM detection
- **Duplicate Prevention:** SHA-256 file hashing
- **Data Safety:** Append-only, no overwrites
- **Incremental:** Only new files imported
- **Portable:** No build tools required

## 📄 License

MIT

---

**Made with ❤️ for health data archiving**
