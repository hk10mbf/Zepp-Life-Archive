# 🔄 Migration to Monorepo Structure

## Why Monorepo?

### ❌ Current Problems
```
root/
├── node_modules/              # Backend deps (Express, sql.js, etc.)
├── frontend/
│   └── node_modules/          # Frontend deps (React, Vite, etc.)
└── package.json
```

**Issues:**
- ❌ Duplicate dependencies (React, date-fns có thể dùng chung)
- ❌ 2 `node_modules` folders (~300MB total)
- ❌ 2 `package.json` files
- ❌ Hard to share code giữa backend & frontend
- ❌ Version conflicts (date-fns backend vs frontend)

### ✅ Monorepo Benefits
```
root/
├── node_modules/              # SHARED dependencies
├── packages/
│   ├── backend/               # Backend only deps
│   ├── frontend/              # Frontend only deps
│   └── core/                  # Shared utilities
├── package.json               # Root workspace
└── yarn.lock                  # Pin ALL versions
```

**Benefits:**
- ✅ **Single `node_modules`** - No duplicates
- ✅ **Shared dependencies** - React, date-fns used by both
- ✅ **Version pinning** - yarn.lock for everything
- ✅ **Code sharing** - `@zepp/core` for common logic
- ✅ **Faster installs** - Yarn workspaces hoisting
- ✅ **Single command** - `yarn dev` starts both
- ✅ **Better DX** - `yarn workspace @zepp/frontend add recharts`

---

## 🎯 New Structure

```
zepp-life-archive/
├── node_modules/              # Shared deps (hoisted)
│
├── packages/
│   ├── backend/               # Backend package
│   │   ├── server/
│   │   │   └── api.js
│   │   ├── cli/
│   │   │   ├── sync.js
│   │   │   ├── db-info.js
│   │   │   └── ...
│   │   ├── database/
│   │   │   ├── connection.js
│   │   │   └── repositories/
│   │   ├── importers/
│   │   ├── exporters/
│   │   ├── tests/
│   │   └── package.json       # Backend deps
│   │
│   ├── frontend/              # Frontend package
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── App.jsx
│   │   ├── index.html
│   │   ├── vite.config.js
│   │   └── package.json       # Frontend deps
│   │
│   └── core/                  # Shared package
│       ├── hasher.js
│       ├── parser.js
│       ├── logger.js
│       └── package.json       # Shared deps
│
├── config/                    # Shared config
├── data/                      # Data storage
├── docs/                      # Documentation
│
├── package.json               # Root workspace
├── yarn.lock                  # Pin all versions
└── .yarnrc                    # Yarn config
```

---

## 📋 Migration Steps

### Step 1: Install Yarn (if not installed)
```bash
npm install -g yarn

# Check version
yarn --version
# Should be >= 1.22.0
```

### Step 2: Backup Current Setup
```bash
# Create backup
cp -r . ../zepp-life-archive-backup

# Or commit current state
git add .
git commit -m "chore: backup before monorepo migration"
```

### Step 3: Move Files to Packages

#### Move Backend
```bash
mkdir -p packages/backend/{server,cli,database,importers,exporters,tests}

# Move source files
mv src/server packages/backend/
mv src/cli packages/backend/
mv src/database packages/backend/
mv src/importers packages/backend/
mv src/exporters packages/backend/

# Move tests
mv tests packages/backend/

# Create backend package.json (see below)
```

#### Move Frontend
```bash
# Frontend already in its own folder
mv frontend packages/frontend
```

#### Create Core Package
```bash
mkdir -p packages/core

# Move shared utilities
mv src/core/* packages/core/

# Or symlink for now
ln -s ../../src/core packages/core/src
```

### Step 4: Update Root package.json
```json
{
  "name": "zepp-life-archive",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "sync": "node packages/backend/cli/sync.js",
    "db:info": "node packages/backend/cli/db-info.js",
    "server": "node packages/backend/server/api.js",
    "frontend": "yarn workspace @zepp/frontend dev",
    "dev": "concurrently \"yarn server\" \"yarn frontend\"",
    "test": "yarn workspace @zepp/backend test",
    "build": "yarn workspace @zepp/frontend build"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

### Step 5: Create Package JSONs

**packages/backend/package.json:**
```json
{
  "name": "@zepp/backend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "express": "^5.0.0",
    "cors": "^2.8.5",
    "sql.js": "1.17.0",
    "csv-parse": "^5.6.0",
    "@zepp/core": "workspace:*"
  }
}
```

**packages/frontend/package.json:**
```json
{
  "name": "@zepp/frontend",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "recharts": "^2.10.0",
    "date-fns": "^3.0.0",
    "@zepp/core": "workspace:*"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
```

**packages/core/package.json:**
```json
{
  "name": "@zepp/core",
  "version": "1.0.0",
  "private": true,
  "main": "index.js",
  "exports": {
    "./hasher": "./hasher.js",
    "./parser": "./parser.js",
    "./logger": "./logger.js"
  }
}
```

### Step 6: Install Dependencies
```bash
# Remove old node_modules
rm -rf node_modules frontend/node_modules

# Install with Yarn workspaces
yarn install

# This will:
# 1. Install all deps to root node_modules
# 2. Hoist shared deps
# 3. Create yarn.lock
```

### Step 7: Update Import Paths

**Before:**
```javascript
// Backend
const { hasher } = require('../core/hasher');

// Frontend
import { formatDate } from '../utils/date';
```

**After:**
```javascript
// Backend
const { hasher } = require('@zepp/core/hasher');

// Frontend
import { formatDate } from '@zepp/core';
```

### Step 8: Test Everything
```bash
# Test backend
yarn workspace @zepp/backend test

# Test CLI
yarn sync

# Test server
yarn server

# Test frontend
yarn frontend

# Or run both
yarn dev
```

---

## 🎨 Usage After Migration

### Install Dependencies
```bash
# Install to specific package
yarn workspace @zepp/frontend add recharts

# Install to root (dev deps)
yarn add -D -W concurrently

# Update all
yarn upgrade-interactive
```

### Run Commands
```bash
# Backend
yarn server                              # Start API
yarn sync                                # Import data
yarn workspace @zepp/backend test        # Run tests

# Frontend
yarn frontend                            # Dev server
yarn workspace @zepp/frontend build      # Build

# Both
yarn dev                                 # Concurrent dev mode
```

### Add Shared Code
```javascript
// packages/core/constants.js
export const API_URL = process.env.API_URL || 'http://localhost:3000';

// Use in backend
const { API_URL } = require('@zepp/core/constants');

// Use in frontend
import { API_URL } from '@zepp/core/constants';
```

---

## 📊 Comparison

| Aspect | Before (Separated) | After (Monorepo) |
|--------|-------------------|------------------|
| **node_modules** | 2 folders (~300MB) | 1 folder (~200MB) |
| **package.json** | 2 files | 4 files (organized) |
| **Install time** | ~40s | ~25s (hoisting) |
| **Code sharing** | Copy-paste | Import from `@zepp/core` |
| **Version control** | 2 package-lock.json | 1 yarn.lock |
| **Dev command** | 2 terminals | `yarn dev` (1 command) |
| **Workspace commands** | N/A | ✅ `yarn workspace` |

---

## ⚡ Advanced: Why Yarn over npm?

### Yarn Advantages
1. **Workspaces** - Built-in monorepo support
2. **Hoisting** - Smarter dependency deduplication
3. **Lock file** - More deterministic (yarn.lock)
4. **Plugins** - Extensible (Yarn Berry)
5. **Speed** - Parallel installs
6. **Cache** - Global cache (~/.yarn/cache)

### npm Workspaces (Alternative)
npm 7+ also supports workspaces, but:
- ❌ Less mature
- ❌ Slower hoisting
- ❌ No `yarn workspace` convenience
- ✅ No new tool needed

**Recommendation:** Yarn cho monorepo, npm cho simple projects.

---

## 🔧 Configuration Files

### .yarnrc
```
# Yarn 1.x config
--install.prefer-offline true
--install.silent true
```

### .npmrc (optional, for yarn berry)
```
nodeLinker: node-modules
enableGlobalCache: true
```

---

## 🚀 Final Structure Benefits

### Code Organization ✅
```
packages/
├── backend/        # All backend logic
├── frontend/       # All frontend UI
└── core/           # Shared utilities
```

### Dependency Management ✅
```
yarn.lock           # Pin EVERYTHING
node_modules/       # Single source of truth
```

### Developer Experience ✅
```bash
yarn dev            # Start everything
yarn test           # Test everything
yarn workspace      # Target specific package
```

### Scalability ✅
```
Future packages:
├── mobile/         # React Native app
├── desktop/        # Electron app
└── api-client/     # Shared API client
```

---

## ⚠️ Migration Risks

### Low Risk
- ✅ File moves (can undo)
- ✅ package.json changes (can revert)
- ✅ Yarn install (can delete node_modules)

### Medium Risk
- ⚠️ Import path updates (many files)
- ⚠️ Config updates (vite.config.js paths)

### Mitigation
1. **Backup first** (git commit)
2. **Test frequently** (after each step)
3. **Keep old structure** (until verified)

---

## 🎯 Recommendation

### Option A: Full Migration (Recommended)
**Time:** ~1 hour  
**Benefit:** Clean structure, better DX  
**Risk:** Medium (many file moves)

### Option B: Gradual Migration
**Time:** ~30 min + future  
**Benefit:** Lower risk  
**Risk:** Low (can test incrementally)

**Steps:**
1. Week 1: Setup workspaces, don't move files yet
2. Week 2: Move backend to packages/backend
3. Week 3: Move frontend to packages/frontend
4. Week 4: Create packages/core

### Option C: Keep Current (Simple)
**Time:** 0  
**Benefit:** Already working  
**Risk:** None

**When to migrate:**
- ✅ When adding more packages (mobile app, etc.)
- ✅ When sharing code between backend/frontend
- ✅ When dependencies get messy
- ❌ If current setup works fine for you

---

## 💭 My Recommendation

**For your project:**

### Keep Current Structure ⭐ (Recommended for now)
**Why:**
- Current setup already works
- Only 2 packages (backend + frontend)
- Not much shared code yet
- Migration effort vs benefit = not worth NOW

### Migrate Later When:
1. ✅ You add 3rd package (mobile app, CLI tool)
2. ✅ You want to share code heavily
3. ✅ You're comfortable with Yarn workspaces
4. ✅ Dependencies become a problem

### Quick Win: Add Yarn (Partial Migration)
**Time:** 5 minutes  
**Benefit:** Pin versions, faster installs  
**Risk:** Very low

```bash
# Just add yarn.lock
yarn import              # Convert package-lock.json
yarn install             # Creates yarn.lock

# Keep current structure, just use yarn
yarn server
yarn frontend
```

---

## 📚 Resources

- [Yarn Workspaces Docs](https://classic.yarnpkg.com/lang/en/docs/workspaces/)
- [Monorepo Tools Comparison](https://monorepo.tools/)
- [Lerna vs Yarn Workspaces](https://www.npmjs.com/package/lerna)

---

## ✅ Decision Matrix

| Need | Keep Current | Add Yarn Only | Full Monorepo |
|------|--------------|---------------|---------------|
| Works today | ✅ | ✅ | ✅ |
| Pin versions | ⚠️ 2 locks | ✅ | ✅ |
| Share code | ❌ | ❌ | ✅ |
| Add packages | ⚠️ Manual | ⚠️ Manual | ✅ |
| DX | Good | Better | Best |
| Setup time | 0 | 5 min | 1 hour |

---

**What do you think? Migrate now or later?** 🤔
