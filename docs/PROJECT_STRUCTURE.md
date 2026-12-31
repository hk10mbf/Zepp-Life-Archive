# Zepp Life Archive - Project Structure

TypeScript monorepo (Yarn workspaces). Backend & core compile `tsc` → `dist/` (ESM); frontend is React + Vite.

## 📂 Directory Layout

```
zepp-life-archive/
│
├── 📄 README.md                    # Main project overview
├── 📄 package.json                 # Workspace root: scripts + devDeps
├── 📄 tsconfig.base.json           # Shared TS config (strict)
├── 📄 eslint.config.mjs            # ESLint flat config
├── 📄 .prettierrc                  # Prettier config
├── 📄 start-backend.bat            # Quick-start scripts (Windows)
├── 📄 start-frontend.bat
│
├── 📁 config/                      # Shared configuration
│   ├── datasets.json               # 11 dataset definitions
│   └── system.sql                  # System tables schema
│
├── 📁 data/                        # Data directory (gitignored)
│   ├── incoming/zepp-life/         # Raw CSV exports (11 dataset dirs)
│   ├── database/zepp-life.db       # SQLite database (~46 MB)
│   ├── staging/                    # Import staging area
│   └── exports/                    # JSON/SQL exports
│
├── 📁 packages/
│   │
│   ├── 📦 core/                    # @zepp/core — shared lib
│   │   ├── src/
│   │   │   ├── index.ts            # Public exports
│   │   │   ├── types.ts            # Dataset/CSV types
│   │   │   ├── api-types.ts        # API request/response types
│   │   │   ├── datasets.config.ts  # Generated from config/datasets.json
│   │   │   ├── hasher.ts           # SHA-256 file hashing
│   │   │   ├── parser.ts           # CSV parsing (csv-parse, BOM)
│   │   │   ├── scanner.ts          # Incoming file scanner
│   │   │   └── logger.ts           # Logging utility
│   │   ├── tsconfig.json
│   │   └── package.json            # main/exports → dist/
│   │
│   ├── 📦 backend/                 # @zepp/backend — Node.js backend
│   │   ├── cli/                    # CLI tools (→ dist/cli/)
│   │   │   ├── sync.ts             # Incremental import
│   │   │   ├── db-info.ts          # Database statistics
│   │   │   ├── inspect.ts          # Inspect batch/file
│   │   │   └── export.ts           # JSON/SQL export
│   │   ├── server/
│   │   │   └── api.ts              # Express API — 13 endpoints
│   │   ├── database/
│   │   │   ├── connection.ts       # sql.js connection + migrations
│   │   │   ├── query-utils.ts      # Result → object helpers
│   │   │   ├── schema/             # .sql schema files
│   │   │   └── repositories/       # batch/file/conflict repos
│   │   ├── importers/
│   │   │   ├── import-manager.ts   # Import orchestration
│   │   │   └── zepp-life/          # Per-dataset importers
│   │   ├── exporters/
│   │   │   ├── json-exporter.ts
│   │   │   └── sql-exporter.ts
│   │   ├── lib/
│   │   │   ├── paths.ts            # Root dir resolution
│   │   │   └── config.ts           # datasets.json loader
│   │   ├── tests/                  # Custom runner → dist/tests/
│   │   ├── tsconfig.json
│   │   └── package.json            # "#"-prefixed import aliases
│   │
│   └── 📦 frontend/                # @zepp/frontend — React dashboard
│       ├── src/
│       │   ├── main.tsx            # Entry point
│       │   ├── App.tsx             # Nav + lazy-loaded pages + ErrorBoundary
│       │   ├── api/client.ts       # Typed API client
│       │   ├── hooks/
│       │   │   ├── useHealthData.ts
│       │   │   └── useDatasetDateRange.ts
│       │   ├── components/
│       │   │   ├── ErrorBoundary.tsx
│       │   │   ├── IntradayActivity.tsx   # Minute-level steps chart
│       │   │   ├── SleepHypnogram.tsx     # Sleep stage hypnogram
│       │   │   ├── cards/          # SummaryCard
│       │   │   ├── charts/         # Recharts components
│       │   │   └── filters/        # DateRangePicker
│       │   ├── pages/              # Dashboard, Activity, Sleep,
│       │   │                       # HeartRate, Body, Sport, Settings
│       │   └── utils/dates.ts      # Mixed-format date parsing
│       ├── vite.config.ts          # "@" → src alias
│       ├── tsconfig.json           # paths: @/* → ./src/*
│       └── package.json
│
├── 📁 docs/                        # Documentation
│   ├── README.md                   # Docs index
│   ├── ORGANIZATION.md             # Docs organization
│   ├── PROJECT_STRUCTURE.md        # This file
│   ├── architecture/  implementation/  testing/
│   ├── guides/                     # QUICK_START, API_GUIDE, FRONTEND_GUIDE
│   ├── migration/                  # Migration plans & reports
│   └── archive/                    # Deprecated docs
│
└── 📁 .github/workflows/
    └── ci.yml                      # CI: lint, format, build, tests
```

## 🔑 Key Files

### Root
- **package.json** — workspace scripts (`build`, `dev`, `test`, `lint`, `format`)
- **tsconfig.base.json** — strict TS defaults for all packages

### Backend
- **server/api.ts** — 13 REST endpoints (health, dashboard, ranges, heatmap, stats, body, sport, minute-level, meta)
- **database/connection.ts** — sql.js wrapper, schema init, save/load
- **importers/import-manager.ts** — SHA-256 dedup, batch tracking, conflict detection
- **lib/paths.ts** — resolves repo root from `src/` or `dist/`

### Frontend
- **App.tsx** — nav state + `React.lazy` pages + `ErrorBoundary` + `Suspense`
- **api/client.ts** — typed fetch wrappers for all endpoints
- **utils/dates.ts** — `parseZeppDate`/`formatZeppDate` for the 3 DB date formats
- **hooks/useDatasetDateRange.ts** — default ranges anchored to each dataset's real last date

### Tests
- **backend/tests/** — custom runner, 31 tests (compiled to `dist/tests/`)
- **frontend/src/utils/dates.test.ts** — vitest, 6 tests

## 🗂️ Data Flow

```
CSV (data/incoming/zepp-life/<DATASET>/)
  → scanner.ts → parser.ts → hasher.ts (SHA-256)
  → import-manager.ts → repositories → zepp-life.db
  → server/api.ts (Express :3000)
  → frontend api/client.ts → React pages (:5173)
```

## 🛠️ Commands

```bash
yarn install          # Install all workspaces
yarn build            # core + backend (tsc) + frontend (vite)
yarn dev              # Build backend, then API (:3000) + Vite (:5173)
yarn sync             # Import new CSV files
yarn test             # Backend tests (31)
yarn test:frontend    # Frontend tests (vitest)
yarn lint             # ESLint
yarn format           # Prettier
```

## 🧩 Conventions

- **Backend imports:** `#lib/`, `#database/`, `#importers/`, `#exporters/`, `#server/`, `#tests/`, `#cli/` (package.json `imports`, resolved to `dist/`)
- **Frontend imports:** `@/` → `src/` (Vite alias + tsconfig paths)
- **Shared types:** `@zepp/core` exports `types.ts`, `api-types.ts`, generated `datasets.config.ts`
- **DB date formats differ per table:** `activity`/`heartrate_auto` = `YYYY-MM-DD`, `sleep` = `DD-MM-YY`, `body`/`sport` = `YYYY-MM-DD HH:mm:ss+0000` — always go through `formatZeppDate`/SQL normalization

---

**Last updated:** December 31, 2026 (post-TypeScript migration)
