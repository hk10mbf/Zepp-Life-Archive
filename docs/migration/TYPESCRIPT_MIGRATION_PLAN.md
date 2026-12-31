# Kế hoạch migrate toàn bộ project sang TypeScript

> **Trạng thái:** Draft — chờ approve trước khi implement
> **Ngày:** 2026-12-31
> **Phạm vi:** `packages/core`, `packages/backend`, `packages/frontend` + root scripts

---

## 1. Mục tiêu

- Convert 100% source code (`.js`/`.jsx`) sang TypeScript (`.ts`/`.tsx`)
- Type-safe end-to-end: shared types giữa backend ↔ frontend
- Giữ nguyên 100% behavior: CLI commands, API endpoints, database schema, import pipeline
- Không phá vỡ data hiện có (`data/database/zepp-life.db`, ~838k records)

## 2. Quyết định kỹ thuật (đã chốt với user)

| Quyết định | Lựa chọn |
|---|---|
| Legacy dirs `src/`, `frontend/`, `tests/` ở root | **Xóa luôn** (git history vẫn giữ backup) |
| Module system backend/core | **ESM toàn bộ** (`import`/`export`, `"type": "module"`) |
| Cách chạy backend/core | **`tsc` compile ra `dist/`**, chạy `node dist/...` |
| Frontend | Vite + React + TSX (Vite xử lý TS native, không cần bước compile riêng) |

## 3. Phạm vi chi tiết

### 3.1. Convert sang TypeScript

| Package | Files | Ghi chú |
|---|---|---|
| `packages/core` | 5 files: `hasher`, `parser`, `scanner`, `logger`, `index` | Shared utils, export types mới |
| `packages/backend` | ~20 files: `cli/` (4), `server/api`, `database/` (connection + 3 repositories), `importers/`, `exporters/` (2), `lib/paths`, `tests/` (5) | Lớn nhất, ESM conversion |
| `packages/frontend` | ~15 files: `App`, `main`, `api/client`, `hooks/`, `pages/` (6), `components/` (cards/charts/filters) | `.jsx` → `.tsx`, thêm types cho props/state |

### 3.2. Xóa (legacy, trùng lặp với packages/)

- `src/` — bản cũ của backend (cli, core, database, exporters, importers, server, security, utils)
- `frontend/` — bản cũ của frontend (chỉ có 5 files, thiếu nhiều components)
- `tests/` — bản cũ của test suite
- `convert-csv-to-sql.js`, `test-sql.js`, `example-queries.sql`, `zepp-life-data.sql` ở root — script one-off, review lại trước khi xóa (xem mục 7)

### 3.3. Không động vào

- `config/datasets.json`, `config/default.json` — giữ JSON (có thể thêm JSON schema/types sau)
- `data/` — database và CSVs giữ nguyên
- `docs/` — chỉ thêm docs mới
- `backups/`, logs
- `packages/frontend/dist/` — build output, regenerate sau

## 4. Cấu trúc đích

```
zepp-life-archive/                    # root (thêm tsconfig.base.json)
├── tsconfig.base.json                # shared compiler options
├── package.json                      # scripts cập nhật trỏ dist/
│
├── packages/
│   ├── core/
│   │   ├── package.json              # "type": "module", main → dist/index.js
│   │   ├── tsconfig.json             # extends base, outDir: dist
│   │   └── src/                      # *.ts (hasher, parser, scanner, logger, types)
│   │
│   ├── backend/
│   │   ├── package.json              # "type": "module"
│   │   ├── tsconfig.json             # extends base, outDir: dist, rootDir: .
│   │   ├── cli/*.ts                  # sync, db-info, inspect, export
│   │   ├── server/api.ts
│   │   ├── database/{connection.ts, repositories/*.ts, schema/system.sql}
│   │   ├── importers/import-manager.ts
│   │   ├── exporters/{json,sql}-exporter.ts
│   │   ├── lib/paths.ts
│   │   └── tests/**/*.ts             # compile chung vào dist/tests
│   │
│   └── frontend/
│       ├── package.json              # "type": "module" (đã có)
│       ├── tsconfig.json             # Vite-style: bundler resolution, jsx: react-jsx
│       ├── vite.config.ts            # đổi từ .js
│       └── src/**/*.{ts,tsx}
│
└── docs/migration/TYPESCRIPT_MIGRATION_PLAN.md   # file này
```

**Lưu ý cấu trúc backend:** giữ nguyên layout thư mục hiện tại (`cli/`, `server/`...) ở source, `tsc` mirror sang `dist/` → `dist/cli/sync.js`, `dist/server/api.js`. `rootDir: "."` + exclude `node_modules`, `dist`.

## 5. Dependencies cần thêm

### Root `package.json` (devDependencies)
- `typescript` (^5.x)

### `packages/core` (devDependencies)
- `typescript`, `@types/node`

### `packages/backend` (devDependencies)
- `typescript`, `@types/node`
- `@types/express` (v5), `@types/cors`
- `@types/sql.js` — sql.js không bundle types đầy đủ; verify khi cài, fallback: viết `types/sql-js.d.ts` declaration tối thiểu
- `csv-parse` đã bundle types sẵn ✓

### `packages/frontend` (devDependencies)
- `typescript`, `@types/react`, `@types/react-dom`
- `@types/recharts` (recharts v2 không bundle types đầy đủ — verify)
- `date-fns` bundle types sẵn ✓

> Nguyên tắc: chỉ thêm devDependencies cho types; không đổi version runtime deps.

## 6. Shared types — trọng tâm của migration

Tạo `packages/core/src/types/` export qua `@zepp/core`:

```ts
// types/dataset.ts
interface ColumnDef { name: string; type: string; primaryKey?: boolean }
interface DatasetConfig {
  name: string; folder: string; tableName: string; description: string;
  columns: ColumnDef[]; naturalKey?: string[]; timestampColumn?: string;
  timestampColumns?: string[];
}
interface CsvRecord { [key: string]: string | number | null }

// types/import.ts
interface ImportResult { imported: number; skipped: number; conflicts?: number; ... }
interface ImportStats { filesProcessed; filesSkipped; recordsImported; recordsSkipped; conflicts }

// types/api.ts — response shapes cho 11 endpoints
interface DashboardSummary { date; activity; heartRate; sleep; body }
interface WeeklyTrend { data: ActivityDay[]; summary: {...} }
// ... ActivityRange, HeartRateRange, SleepRange, StatsOverview, BodyHistory, SportSession, DateRange
```

- Backend `api.ts` dùng types này cho response → `res.json<DashboardSummary>(...)`
- Frontend `api/client.ts` import types từ `@zepp/core` → `fetchAPI<T>` generic → pages/hooks được type-safe
- `datasets.json` load → validate/parse thành `DatasetConfig[]` (thêm hàm `loadDatasets()` typed trong core hoặc backend)

## 7. Các phase thực hiện

### Phase 0 — Dọn dẹp & chuẩn bị (nhỏ)
- Commit/WIP check: đảm bảo working tree sạch hoặc commit trước
- Xóa `src/`, `frontend/`, `tests/` ở root
- Review & quyết định root one-off scripts (`convert-csv-to-sql.js`, `test-sql.js`, `zepp-life-data.sql`, `example-queries.sql`) — đề xuất move vào `backups/` hoặc xóa
- Cài `typescript` ở root

### Phase 1 — Tooling
- Tạo `tsconfig.base.json` ở root:
  ```json
  {
    "compilerOptions": {
      "target": "ES2022", "module": "NodeNext", "moduleResolution": "NodeNext",
      "strict": true, "esModuleInterop": true, "skipLibCheck": true,
      "declaration": true, "sourceMap": true, "forceConsistentCasingInFileNames": true
    }
  }
  ```
- `tsconfig.json` cho core & backend (riêng: `module: NodeNext` vì ESM + `"type": "module"`)
- `tsconfig.json` cho frontend (`module: ESNext`, `moduleResolution: bundler`, `jsx: react-jsx`, `noEmit: true` — Vite lo build)
- Thêm `"exports"` types vào `packages/core/package.json` (VD `"types": "./dist/index.d.ts"`)

### Phase 2 — `packages/core` → TS
Files: `hasher.ts`, `parser.ts`, `scanner.ts`, `logger.ts`, `index.ts`, `types/*.ts`
- `require` → `import`; `module.exports` → `export`
- `crypto`, `fs`, `path`, `csv-parse` imports typed
- Thêm return types cho public functions (`sha256File(): string`, `parseCSV(): CsvRecord[]`, ...)
- Build: `tsc -p packages/core` → verify `dist/` output
- **Verify:** `node -e "import('@zepp/core').then(m => console.log(m))"` từ backend context

### Phase 3 — `packages/backend` → TS
Thứ tự dependency-first:
1. `lib/paths.ts` — đơn giản nhất
2. `database/connection.ts` + `schema/` — sql.js types, dynamic JSON config load (thay `require()` bằng `fs.readFileSync` + `JSON.parse`, hoặc `import ... with { type: 'json' }`)
3. `database/repositories/*.ts` (3 files)
4. `importers/import-manager.ts` — dùng types từ core
5. `exporters/*.ts` (2 files)
6. `cli/*.ts` (4 files) — `process.argv` typing
7. `server/api.ts` — Express 5 + types cho routes/queries
8. `tests/**/*.ts` + `run-tests.ts` — runner spawn `node dist/tests/...test.js`

ESM-specific fixes cần xử lý:
- `__dirname` → `fileURLToPath(import.meta.url)` (ở `connection.ts`, `paths.ts`, test runner)
- Dynamic `require(config.json)` → đọc file + `JSON.parse` (an toàn hơn, giữ behavior)
- `module.exports = app` trong api.js → `export default app` + `if (import.meta.url === ...)` guard hoặc giữ listen top-level

Build: `tsc -p packages/backend` → `dist/` mirror cấu trúc
**Verify:** `yarn db:info`, `yarn inspect`, `yarn test` (31/31)

### Phase 4 — `packages/frontend` → TS/TSX
- Đổi extension `.jsx` → `.tsx`, `.js` → `.ts` (api/client, hooks, vite.config)
- `api/client.ts`: `fetchAPI<T>` generic + import API types từ `@zepp/core`
- Components: định nghĩa `interface Props` cho mỗi component (`SummaryCard`, charts, `DateRangePicker`)
- Pages: type cho state (`useState<ActivityDay[]>`), event handlers
- `hooks/useHealthData.ts`: typed fetch + loading/error states
- `vite.config.ts`: Vite native support
- Cài `@types/react`, `@types/react-dom`, `@types/recharts` nếu cần

**Verify:** `yarn build` (tsc typecheck + vite build) + `yarn dev` chạy thử UI

### Phase 5 — Root scripts & docs
Cập nhật root `package.json` scripts:
```json
"sync": "node packages/backend/dist/cli/sync.js",
"db:info": "node packages/backend/dist/cli/db-info.js",
"inspect": "node packages/backend/dist/cli/inspect.js",
"export": "node packages/backend/dist/cli/export.js",
"server": "node packages/backend/dist/server/api.js",
"test": "node packages/backend/dist/tests/run-tests.js",
"build:backend": "tsc -b packages/core packages/backend",
"build": "yarn build:backend && yarn workspace @zepp/frontend build"
```
Thêm `prestart`/`predev` hook hoặc hướng dẫn build trước (`yarn build:backend && yarn dev`).
Cập nhật README.md, PROJECT_STRUCTURE.md, docs liên quan.

### Phase 6 — Verification tổng
- [ ] `yarn build:backend` — 0 type errors
- [ ] `yarn workspace @zepp/frontend build` — pass
- [ ] `yarn test` — 31/31 pass
- [ ] `yarn db:info` — stats đúng như cũ (838,017 records)
- [ ] `yarn sync` — incremental sync chạy đúng (skip files đã import)
- [ ] `yarn dev` — backend :3000 + frontend :5173, check 11 API endpoints + UI pages

## 8. Rủi ro & lưu ý

| Rủi ro | Giảm thiểu |
|---|---|
| `@types/sql.js` không đầy đủ | Viết `.d.ts` bổ sung cho `db.exec/run/prepare`; `skipLibCheck: true` |
| sql.js `exec()` trả `QueryExecResult[]` — typing lỏng | Viết helper `formatResults` typed (đã có sẵn, chỉ thêm types) |
| csv-parse sync API | Dùng `parse` từ `csv-parse/sync` — types sẵn có |
| ESM `__dirname` | `fileURLToPath(import.meta.url)` — checklist trong mỗi file |
| Dynamic JSON config | `readFileSync` + `JSON.parse` + type guard |
| Test runner spawn process | Đổi `node` → compiled `.js` path trong `dist/`; update `findTestFiles` sang `.test.js` trong dist |
| Express 5 types | `@types/express@^5` matching version |
| `record[col]` index typing | `CsvRecord` index signature `[key: string]: string \| number \| null` |
| Recharts types | `@types/recharts` cho v2 |

## 9. Rollback plan

- Mỗi phase commit riêng → revert dễ dàng
- Legacy `src/`, `frontend/`, `tests/` xóa ở Phase 0 nhưng vẫn trong git history
- DB file không bị động vào → data an toàn tuyệt đối
- Nếu migration fail giữa chừng: `git revert` phase đó, `.js` files của packages vẫn còn cho đến khi phase đó hoàn tất (convert = rename + edit, xóa `.js` chỉ sau khi `.ts` build pass)

## 10. Ước lượng effort

| Phase | Files | Độ khó |
|---|---|---|
| 0. Cleanup | ~10 dirs/files | Dễ |
| 1. Tooling | 4 tsconfig + package.json | Dễ |
| 2. Core | 5 files | Dễ |
| 3. Backend | ~20 files | Trung bình (nhiều sql.js/express typing) |
| 4. Frontend | ~15 files | Trung bình (component props typing) |
| 5-6. Scripts & verify | — | Dễ |

**Tổng: ~40 files convert**

## 11. Câu hỏi mở (sẽ quyết khi implement)

1. Root one-off scripts (`convert-csv-to-sql.js`, `test-sql.js`, `example-queries.sql`, `zepp-life-data.sql`) — xóa hay archive?
2. `packages/backend/tests/importers/` và `tests/security/` đang **rỗng** — có cần giữ structure không?
3. Có muốn generate `config/datasets.json` types tự động (json-schema-to-typescript) hay viết tay?
