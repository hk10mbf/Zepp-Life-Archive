# Zepp Life Archive – Append-only Data Pipeline

Personal health data archive system for Zepp Life exports. Implements an **incremental, append-only** import pipeline with SHA-256 file tracking, conflict detection, and encrypted backups.

## 🎯 Kiến trúc

```
CSV Source → Scanner & Hash → Parser & Validator → Append-only Importer
                                                           ↓
                                                       SQLite DB
                                                           ↓
                                           ┌───────────────┴────────────────┐
                                           ↓                                ↓
                                      JSON Export                   Encrypted Backup
                                                                           ↓
                                                                        GitHub
```

### Nguyên tắc cốt lõi

| Hạng mục | Quyết định |
|----------|------------|
| Import | **Insert-only** (không UPDATE) |
| Duplicate | **Ignore** (giữ nguyên record cũ) |
| Existing records | **Immutable** (không thay đổi) |
| Raw CSV | **Giữ nguyên** (không xóa) |
| Database | **SQLite** với WAL mode |
| File tracking | **SHA-256** hash |
| Conflict detection | **Record fingerprint** |
| Export | JSON + SQL |
| Backup | **AES-256-GCM encrypted** |
| GitHub | **Chỉ upload backup đã mã hóa** |

## 📦 Cấu trúc Project

```
zepp-life-archive/
├── config/
│   ├── default.json          # Cấu hình hệ thống
│   └── datasets.json          # Định nghĩa 11 datasets
│
├── data/                      # KHÔNG commit plaintext
│   ├── incoming/zepp-life/    # CSV files từ Zepp Life
│   ├── database/              # SQLite database
│   ├── exports/               # JSON & SQL exports
│   └── staging/               # Temporary files
│
├── backups/                   # Encrypted backups (commit OK)
│
├── src/
│   ├── cli/                   # CLI commands
│   │   ├── inspect.js         # Khảo sát CSV files
│   │   ├── sync.js            # Import incremental
│   │   ├── export.js          # Export JSON/SQL
│   │   ├── backup.js          # Encrypted backup
│   │   └── db-info.js         # Database stats
│   │
│   ├── core/                  # Core utilities
│   │   ├── hasher.js          # SHA-256 & fingerprinting
│   │   ├── scanner.js         # File scanning
│   │   ├── parser.js          # CSV parsing
│   │   └── logger.js          # Logging
│   │
│   ├── database/
│   │   ├── connection.js      # SQLite connection
│   │   ├── schema/
│   │   │   └── system.sql     # System tables
│   │   └── repositories/      # Data access layer
│   │
│   ├── importers/
│   │   └── import-manager.js  # Import orchestration
│   │
│   └── exporters/
│       ├── json-exporter.js
│       └── sql-exporter.js
│
└── tests/
```

## 🚀 Cài đặt & Sử dụng

### 1. Cài đặt dependencies

```bash
npm install
```

**Lưu ý:** Yêu cầu Node.js >= 14. Package `better-sqlite3` cần build tools trên Windows.

### 2. Chuẩn bị dữ liệu

Copy các thư mục CSV từ Zepp Life export vào `data/incoming/zepp-life/`:

```
data/incoming/zepp-life/
├── ACTIVITY/
├── ACTIVITY_MINUTE/
├── ACTIVITY_STAGE/
├── BODY/
├── HEALTH_DATA/
├── HEARTRATE/
├── HEARTRATE_AUTO/
├── SLEEP/
├── SLEEP_MINUTE/
├── SPORT/
└── USER/
```

### 3. Khảo sát dữ liệu

```bash
npm run inspect
```

Kiểm tra:
- Số lượng files và records
- SHA-256 của từng file
- Sample data
- Column names

### 4. Đồng bộ dữ liệu (Import)

```bash
npm run sync
```

**Cơ chế hoạt động:**
1. Scan tất cả CSV files
2. Tính SHA-256 của mỗi file
3. Kiểm tra `imported_files` table:
   - Nếu hash đã tồn tại → **Skip file**
   - Nếu hash mới → Parse và import
4. Với mỗi record:
   - Kiểm tra natural key (ví dụ: date + time)
   - Nếu record đã tồn tại:
     - Tính fingerprint (hash của nội dung)
     - Nếu fingerprint khác → Ghi nhận **conflict**
     - Không UPDATE record cũ
   - Nếu record mới → INSERT
5. Ghi log vào `import_batches` table

**Chạy lại an toàn:** Có thể chạy `npm run sync` nhiều lần, hệ thống tự động skip files/records đã import.

### 5. Xem thông tin database

```bash
npm run db:info
```

Hiển thị:
- Kích thước database
- Lịch sử import batches
- Số lượng records trong mỗi table
- Conflicts chưa resolve

### 6. Export dữ liệu

```bash
# Export cả JSON và SQL
npm run export

# Chỉ export JSON
npm run export json

# Chỉ export SQL
npm run export sql
```

Output:
- `data/exports/json/` - Mỗi table một file JSON
- `data/exports/sql/` - Mỗi table một file SQL + file combined

## 📊 Database Schema

### System Tables (Quản lý Pipeline)

#### `import_batches`
Lịch sử mỗi lần chạy sync:
- `id`, `started_at`, `completed_at`, `status`
- `files_scanned`, `files_processed`, `records_inserted`

#### `imported_files`
Tracking files đã import:
- `dataset`, `filename`, `filepath`
- **`sha256`** - Hash của file để detect duplicate
- `records_total`, `records_imported`
- `batch_id` (foreign key)

#### `import_conflicts`
Ghi nhận xung đột:
- `dataset`, `natural_key`, `record_fingerprint`
- `existing_data`, `new_data`
- `conflict_type`: `duplicate` | `modified`

#### `import_errors`
Log các lỗi khi import:
- `dataset`, `error_type`, `error_message`
- `record_data`, `line_number`

### Data Tables (11 datasets)

Từ config `config/datasets.json`:

1. **activity** - Hoạt động hàng ngày
2. **activity_minute** - Hoạt động từng phút  
3. **activity_stage** - Các giai đoạn hoạt động
4. **body** - Số đo cơ thể
5. **health_data** - Số đo sức khỏe
6. **heartrate** - Nhịp tim thủ công
7. **heartrate_auto** - Nhịp tim tự động
8. **sleep** - Giấc ngủ hàng ngày
9. **sleep_minute** - Chi tiết giấc ngủ từng phút
10. **sport** - Các hoạt động thể thao
11. **user** - Thông tin người dùng

## 🔍 Workflow: Import Incremental

```mermaid
flowchart TD
    A[Start Sync] --> B[Scan CSV folders]
    B --> C[Calculate SHA-256]
    C --> D{File already imported?}
    D -->|Yes| E[Skip file]
    D -->|No| F[Parse CSV]
    F --> G[Validate records]
    G --> H{Valid?}
    H -->|No| I[Record import error]
    H -->|Yes| J[Calculate record fingerprints]
    J --> K{Record exists?}
    K -->|Yes| L[Check if modified → Log conflict]
    K -->|No| M[INSERT new record]
    M --> N[Update import manifest]
    E --> O[Finish]
    I --> O
    L --> O
    N --> O
```

## 🔐 Bảo mật

### Dữ liệu cá nhân (KHÔNG commit)

File `.gitignore` đã cấu hình:

```gitignore
# Raw personal data
data/incoming/
data/database/
data/exports/
data/staging/

# Encrypted backups are allowed
backups/*
!backups/.gitkeep
```

### Encrypted Backup (Phase 5 - TODO)

```bash
npm run backup
```

- Algorithm: **AES-256-GCM**
- Key derivation: **scrypt** từ passphrase
- Compression: **gzip**
- Output: `backups/zepp-life-backup-YYYYMMDD.enc`

**An toàn commit lên GitHub:** Chỉ file `.enc` được commit.

## 📝 Truy vấn hữu ích

### Xem batch history

```sql
SELECT * FROM import_batches ORDER BY started_at DESC LIMIT 10;
```

### Xem files đã import

```sql
SELECT dataset, filename, sha256, imported_at, records_imported
FROM imported_files
ORDER BY imported_at DESC;
```

### Xem conflicts

```sql
SELECT * FROM import_conflicts WHERE resolved = 0;
```

### Phân tích dataset lớn nhất

```sql
SELECT 
  dataset, 
  COUNT(*) as file_count,
  SUM(records_imported) as total_records
FROM imported_files
GROUP BY dataset
ORDER BY total_records DESC;
```

## 🛠️ Development

### Phase 1 ✅ (Hoàn thành)
- [x] Project structure
- [x] Database schema (system tables)
- [x] SHA-256 file hashing
- [x] CSV parser with BOM handling
- [x] Import manager với conflict detection
- [x] CLI: inspect, sync, db:info
- [x] Export JSON/SQL

### Phase 2-6 (Upcoming)
- [ ] Record fingerprint optimization
- [ ] AES-256-GCM encryption
- [ ] Backup/restore commands
- [ ] GitHub integration
- [ ] Tests
- [ ] Performance tuning

## 🤝 So sánh với phương án đơn giản

| Feature | Simple (convert-csv-to-sql.js) | Archive (hiện tại) |
|---------|--------------------------------|-------------------|
| Import | One-time | **Incremental** |
| Duplicate detection | None | **SHA-256 + fingerprint** |
| Conflict tracking | None | **Full tracking** |
| History | None | **All batches logged** |
| Re-import safety | ⚠️ Manual | ✅ Automatic |
| Backup | None | **Encrypted** |
| Extendable | ❌ | ✅ Modular |

## 📚 Tài liệu tham khảo

- **suggest-from-chatGPT.md** - Kiến trúc ban đầu
- **config/datasets.json** - Dataset definitions
- **src/database/schema/system.sql** - System tables

## 💡 Tips

### Thêm CSV mới

Chỉ cần copy vào `data/incoming/zepp-life/[DATASET]/` và chạy:

```bash
npm run sync
```

### Xóa duplicate imports (nếu cần)

```sql
-- Backup trước
.backup backup.db

-- Xóa batch và files liên quan
DELETE FROM import_batches WHERE id = <batch_id>;
DELETE FROM imported_files WHERE batch_id = <batch_id>;
```

### Export cho analysis tool khác

```bash
npm run export json
# Dùng files trong data/exports/json/
```

---

**Version:** 1.0.0  
**Node.js:** >= 14.0.0  
**License:** MIT (Private use)
