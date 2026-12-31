# Zepp Life Archive

Convert và quản lý dữ liệu health từ Zepp Life app thành SQLite database với **append-only architecture**, SHA-256 tracking, và incremental sync.

## ✨ Features

- ✅ **Incremental sync** - Chỉ import files mới
- ✅ **SHA-256 tracking** - Tự động detect duplicates
- ✅ **Conflict detection** - Append-only với conflict logging
- ✅ **Batch history** - Track tất cả import batches
- ✅ **11 datasets** - Activity, Sleep, Heart Rate, Body, Sport...
- ✅ **Export tools** - JSON và SQL format
- ✅ **Web Dashboard** - React UI với charts và visualizations 🎨 **NEW!**
- ✅ **Zero build tools** - Pure JavaScript với sql.js

## 🚀 Quick Start

### CLI Usage
```bash
# 1. Install dependencies
npm install

# 2. Copy CSV files vào data/incoming/zepp-life/[DATASET]/

# 3. Run sync
npm run sync

# 4. View database info
npm run db:info
```

### Web Dashboard (NEW! 🎨)
```bash
# 1. Start backend
npm run server
# → Backend running on http://localhost:3000

# 2. Start frontend (new terminal)
cd frontend
npm run dev
# → Frontend running on http://localhost:5173

# 3. Open browser
# → http://localhost:5173
```

**Chi tiết:** [START_WEB.md](START_WEB.md) | [WEB_UI_GUIDE.md](WEB_UI_GUIDE.md)

## 📊 Current Status

✅ **838,017 records** imported  
✅ **11 datasets** configured  
✅ **45.30 MB** database  
✅ **31/31 tests** passed  
✅ **Production ready**

## 📚 Documentation

### Quick Links
- **[Quick Start](QUICK_START.md)** - Bắt đầu ngay trong 5 phút
- **[Architecture](docs/architecture/suggest-from-chatGPT.md)** - Kiến trúc append-only pipeline
- **[Implementation Guide](docs/implementation/README-NEW.md)** - Hướng dẫn chi tiết
- **[Test Coverage](docs/testing/TESTS_COMPLETE.md)** - 31 tests, all passed
- **[Final Report](docs/implementation/FINAL_REPORT.md)** - Báo cáo tổng kết

### Full Documentation
Browse all docs: **[docs/](docs/)**

## 📂 Project Structure

```
zepp-life-archive/
├── config/              # Dataset configurations
├── data/
│   ├── incoming/        # CSV files to import
│   ├── database/        # SQLite database
│   └── exports/         # Exported data
├── src/
│   ├── cli/            # Command-line tools
│   ├── core/           # Core modules (hasher, parser, scanner)
│   ├── database/       # Database layer (connection, repositories)
│   ├── importers/      # Import manager
│   └── exporters/      # Export tools
├── tests/              # Test suites (31 tests)
└── docs/               # Documentation
    ├── architecture/   # System architecture
    ├── implementation/ # Implementation details
    └── testing/        # Test documentation
```

## 🛠️ Commands

### CLI Commands
```bash
npm run sync      # Incremental sync (import new files)
npm run db:info   # Show database statistics
npm run inspect   # Inspect specific batch/file
npm run export    # Export to JSON/SQL
npm test          # Run test suite (31 tests)
```

### Web UI Commands
```bash
npm run server              # Start backend API (port 3000)
cd frontend && npm run dev  # Start frontend UI (port 5173)

# Or use batch files (Windows):
start-backend.bat   # Terminal 1
start-frontend.bat  # Terminal 2
```

**Web UI:** http://localhost:5173 (after starting both servers)

## 🧪 Testing

```
✓ core/hasher.test.js          8 tests
✓ core/parser.test.js          7 tests
✓ database/connection.test.js  6 tests
✓ integration/real-data.test.js 10 tests

Total: 31/31 passed ✅
```

**Details:** [docs/testing/TESTS_COMPLETE.md](docs/testing/TESTS_COMPLETE.md)

## 🏗️ Architecture

**Append-only Data Pipeline** với:
- SHA-256 file tracking
- Natural key validation
- Conflict detection
- Batch tracking
- System tables (7 tables)
- Data tables (11 datasets)

**Chi tiết:** [docs/architecture/suggest-from-chatGPT.md](docs/architecture/suggest-from-chatGPT.md)

## 📦 Tech Stack

- **Node.js** - Runtime
- **sql.js 1.17.0** - SQLite (pure JavaScript, no build tools)
- **csv-parse 5.6.0** - CSV parsing with BOM support
- **crypto (built-in)** - SHA-256 hashing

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
