# 🚀 Quick Start - Monorepo Version

After monorepo migration, everything is simpler!

---

## ✅ Setup (First Time Only)

```bash
# Check Yarn version
yarn --version
# Should be: 1.22.22 or higher

# Install all dependencies (all workspaces)
yarn install
# → Installs to root node_modules (shared)
```

---

## 🎯 Daily Usage

### Option 1: Both Together (Recommended) ⭐
```bash
yarn dev
```
This starts:
- Backend API on http://localhost:3000
- Frontend UI on http://localhost:5173

Then open: **http://localhost:5173**

### Option 2: Separate Terminals
```bash
# Terminal 1
yarn server

# Terminal 2  
yarn frontend

# Browser
http://localhost:5173
```

---

## 📊 CLI Commands

```bash
# Import CSV data
yarn sync

# View database stats
yarn db:info

# Inspect batch/file
yarn inspect

# Export data
yarn export

# Run tests
yarn test
```

---

## 📦 Adding Dependencies

### To Backend
```bash
yarn workspace @zepp/backend add express
```

### To Frontend
```bash
yarn workspace @zepp/frontend add recharts
```

### To Root (Dev Dependencies)
```bash
yarn add -D -W concurrently
```

---

## 🔍 Workspace Commands

```bash
# List all workspaces
yarn workspaces info

# Run command in specific workspace
yarn workspace @zepp/backend start
yarn workspace @zepp/frontend build

# Or use shortcuts from root
yarn server    # = yarn workspace @zepp/backend start
yarn frontend  # = yarn workspace @zepp/frontend dev
```

---

## 📂 Project Structure

```
zepp-life-archive/
├── node_modules/              # Shared dependencies
│   └── @zepp/                # Workspace symlinks
│       ├── backend -> packages/backend
│       ├── frontend -> packages/frontend
│       └── core -> packages/core
├── packages/
│   ├── backend/              # Backend + CLI
│   ├── frontend/             # React UI
│   └── core/                 # Shared utilities
├── config/                   # Configuration
├── data/                     # Data storage
├── package.json              # Root workspace
└── yarn.lock                 # Version pinning
```

---

## ✅ Verification

### Check Everything Works
```bash
# 1. Workspaces detected
yarn workspaces info
# Should show 3 workspaces

# 2. Backend works
yarn server
# Should start on :3000

# 3. Frontend works
yarn frontend
# Should start on :5173

# 4. CLI works
yarn db:info
# Should show database stats

# 5. Tests pass
yarn test
# Should show 31/31 passed
```

---

## 🆚 Before vs After

### Before (Separated)
```bash
npm install                    # Install root deps
cd frontend && npm install     # Install frontend deps
npm run server                 # Terminal 1
cd frontend && npm run dev     # Terminal 2
```

### After (Monorepo)
```bash
yarn install                   # Install all workspaces
yarn dev                       # Start both! 🎉
```

**50% fewer commands!** ✅

---

## 🐛 Troubleshooting

### "Cannot find module '@zepp/core'"
```bash
# Reinstall
rm -rf node_modules
yarn install
```

### "Port 3000 already in use"
```bash
# Kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### "Workspaces not found"
```bash
# Check package.json has:
"workspaces": ["packages/*"]

# Run from root
cd /path/to/zepp-life-archive
yarn install
```

---

## 📚 Documentation

- **MONOREPO_COMPLETE.md** - Full migration details
- **MONOREPO_MIGRATION.md** - Migration guide
- **README.md** - Main documentation
- **START_WEB.md** - Web UI guide

---

## 💡 Tips

1. **Always run from root** - Don't cd into packages/
2. **Use `yarn workspace`** - For package-specific commands
3. **One `yarn.lock`** - All versions pinned
4. **Shared deps** - React, date-fns used by both packages
5. **Fast installs** - Yarn caches everything

---

**Enjoy your monorepo! 🎉**
