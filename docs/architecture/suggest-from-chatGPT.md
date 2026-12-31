Đã chốt. Mình sẽ triển khai theo hướng Zepp Life Archive – Append-only Data Pipeline.

Có một thay đổi quan trọng so với phương án trước: vì bạn chọn insert only, database sẽ ưu tiên bảo toàn lịch sử dữ liệu. Một bản ghi đã import sẽ không bị ghi đè bởi dữ liệu từ lần export sau.

1. Kiến trúc chính thức

CSV Source

Giữ nguyên dữ liệu gốc, không sửa hoặc xóa

Scanner & Hash

SHA-256, nhận diện file đã xử lý và file mới.

CSV Parser & Validator

Kiểm tra schema, dữ liệu, timestamp và lỗi.

Append-only Importer

INSERT mới, bỏ qua record đã tồn tại, không UPDATE.

SQLite

Primary archive

JSON

Data export

Encrypted Backup

Mã hóa trước khi đồng bộ lên GitHub

Các nguyên tắc đã chốt

Hạng mục | Quyết định
Import | Insert-only
Duplicate | Ignore
Existing records | Immutable
Raw CSV | Giữ nguyên
Database | SQLite
Export | JSON + SQL
Backup | Encrypted
GitHub | Chỉ upload dữ liệu đã mã hóa
Runtime | Node.js

Lưu ý về Insert-only: nếu cùng một record xuất hiện trong file mới với nội dung khác, hệ thống sẽ không tự sửa record cũ. Nó sẽ ghi nhận xung đột để bạn kiểm tra. Muốn bảo toàn cả hai phiên bản, ta cần có cơ chế revision hoặc conflict archive riêng.

2. Cấu trúc project

Đây là cấu trúc mình đề xuất dùng làm nền tảng lâu dài:

text

zepp-life-archive/
│
├── .gitignore
├── .gitattributes
├── .npmrc
├── package.json
├── package-lock.json
├── README.md
│
├── config/
│   ├── default.json
│   └── datasets.json
│
├── data/                         # Không commit plaintext
│   ├── incoming/
│   │   └── zepp-life/
│   │       ├── ACTIVITY/
│   │       ├── ACTIVITY_MINUTE/
│   │       ├── ACTIVITY_STAGE/
│   │       ├── BODY/
│   │       ├── HEALTH_DATA/
│   │       ├── HEARTRATE/
│   │       ├── HEARTRATE_AUTO/
│   │       ├── SLEEP/
│   │       ├── SLEEP_MINUTE/
│   │       ├── SPORT/
│   │       └── USER/
│   │
│   ├── database/
│   │   └── zepp-life.db
│   │
│   ├── exports/
│   │   ├── json/
│   │   └── sql/
│   │
│   └── staging/
│
├── backups/                      # Chỉ chứa backup mã hóa
│   └── .gitkeep
│
├── src/
│   ├── cli/
│   │   ├── sync.js
│   │   ├── export.js
│   │   ├── backup.js
│   │   └── inspect.js
│   │
│   ├── core/
│   │   ├── scanner.js
│   │   ├── hasher.js
│   │   ├── parser.js
│   │   ├── validator.js
│   │   └── logger.js
│   │
│   ├── database/
│   │   ├── connection.js
│   │   ├── schema/
│   │   │   ├── system.sql
│   │   │   └── datasets/
│   │   ├── migrations/
│   │   └── repositories/
│   │
│   ├── importers/
│   │   ├── import-manager.js
│   │   └── zepp-life/
│   │       ├── activity.js
│   │       ├── body.js
│   │       ├── health-data.js
│   │       ├── heartrate.js
│   │       ├── sleep.js
│   │       ├── sport.js
│   │       └── user.js
│   │
│   ├── exporters/
│   │   ├── json-exporter.js
│   │   └── sql-exporter.js
│   │
│   ├── security/
│   │   ├── encryption.js
│   │   └── backup-manager.js
│   │
│   └── utils/
│       ├── date.js
│       └── file.js
│
└── tests/
    ├── core/
    ├── importers/
    ├── database/
    └── security/

Một vài điểm trong cấu trúc này:

- config/datasets.json: khai báo 11 loại dataset và mapping tương ứng.
- database/schema/system.sql: các bảng quản lý hệ thống.
- database/schema/datasets/: schema riêng cho từng nhóm dữ liệu.
- repositories/: nơi thực hiện truy vấn SQLite.
- importers/zepp-life/: xử lý dữ liệu đặc thù từng nhóm CSV.
- security/: tách biệt logic mã hóa và backup khỏi logic import.

3. Thiết kế database

Mình đề xuất không chỉ có các bảng dữ liệu sức khỏe mà còn có các bảng quản lý pipeline.

Nhóm bảng hệ thống

Bảng | Nhiệm vụ
schema_migrations | Theo dõi phiên bản database
import_batches | Lịch sử mỗi lần chạy import
imported_files | Theo dõi file và SHA-256
import_errors | Ghi nhận file lỗi
import_conflicts | Ghi nhận bản ghi xung đột
dataset_registry | Danh mục dataset

Nhóm bảng dữ liệu

Các bảng dữ liệu thực tế sẽ được tạo theo schema CSV sau khi khảo sát header.

Ví dụ:

sql

CREATE TABLE IF NOT EXISTS imported_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    dataset TEXT NOT NULL,
    filename TEXT NOT NULL,
    sha256 TEXT NOT NULL,

    file_size INTEGER NOT NULL,
    imported_at TEXT NOT NULL,

    batch_id INTEGER,

    UNIQUE(dataset, filename, sha256)
);

import_batches:

sql

CREATE TABLE IF NOT EXISTS import_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    started_at TEXT NOT NULL,
    completed_at TEXT,

    status TEXT NOT NULL,
    files_scanned INTEGER DEFAULT 0,
    files_processed INTEGER DEFAULT 0,
    records_inserted INTEGER DEFAULT 0,
    records_skipped INTEGER DEFAULT 0,
    records_conflicted INTEGER DEFAULT 0
);

import_conflicts sẽ lưu thông tin nhận diện record, file nguồn và nội dung khác biệt để có thể kiểm tra sau này.

Cơ chế chống trùng dữ liệu

Có hai loại hash cần phân biệt:

1. File hash: SHA-256 của toàn bộ file CSV.
2. Record fingerprint: Hash của nội dung record sau khi chuẩn hóa.

Ví dụ:

javascript

const crypto = require('node:crypto');

function sha256(value) {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
}

function fingerprint(record) {
  const canonical = JSON.stringify(
    Object.fromEntries(
      Object.keys(record)
        .sort()
        .map(key => [key, record[key]])
    )
  );

  return sha256(canonical);
}

Đây là fingerprint theo nội dung, chưa phải khóa định danh nghiệp vụ. Khi biết các cột thực tế, chúng ta sẽ thiết kế natural key cho từng dataset nếu có thể.

Ví dụ, hai bản ghi nhịp tim có cùng giá trị nhưng khác thời điểm vẫn phải được lưu riêng.

Quan trọng: Không nên dùng riêng INSERT OR IGNORE trên toàn bộ nội dung CSV mà không hiểu khóa định danh. Nếu không, có thể vô tình loại bỏ các bản ghi hợp lệ.

4. Cơ chế đồng bộ tăng dần

Đây là logic cốt lõi của npm run sync.

mermaid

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
    K -->|Yes| L[Skip or log conflict]
    K -->|No| M[INSERT new record]
    M --> N[Update import manifest]
    E --> O[Finish]
    I --> O
    L --> O
    N --> O

Có một trường hợp đặc biệt cần xử lý:

- File mới có hash mới: xử lý.
- File cũ được export lại nhưng nội dung không đổi: bỏ qua.
- File cũ được export lại và có thêm dữ liệu: xử lý file mới, bỏ qua record đã có.
- File cũ bị thay đổi nội dung: xử lý phần dữ liệu mới và ghi nhận conflict nếu một record có cùng định danh nhưng khác nội dung.

Vì bạn chọn insert-only, hệ thống tuyệt đối không tự UPDATE record lịch sử.

5. Mã hóa backup để đồng bộ GitHub

Mình đề xuất sử dụng AES-256-GCM, với khóa được tạo từ passphrase bằng scrypt.

Luồng backup:

text

SQLite Database
      +
Exported JSON
      |
      v
Create Backup Archive
      |
      v
Compress
      |
      v
AES-256-GCM Encryption
      |
      v
zepp-life-backup-YYYYMMDD.enc
      |
      v
Git Commit & Push

Một số nguyên tắc bảo mật:

- Không lưu passphrase trong source code.
- Không đưa passphrase vào Git.
- Không lưu khóa giải mã trong repository.
- Mỗi backup sử dụng nonce ngẫu nhiên.
- Kiểm tra authentication tag khi giải mã.
- Giữ lại backup cũ để có thể khôi phục các phiên bản lịch sử.

Nên mã hóa cả SQLite database lẫn JSON export trong cùng một archive, tránh để dữ liệu nhạy cảm ở dạng plaintext trong Git.

6. Các lệnh CLI dự kiến

Lệnh | Chức năng
npm run inspect | Kiểm tra cấu trúc CSV
npm run sync | Import dữ liệu tăng dần
npm run export | Export JSON và SQL
npm run backup | Tạo backup mã hóa
npm run restore | Khôi phục backup
npm run db:info | Xem thống kê database

Quy trình sử dụng hàng ngày:

bash

# 1. Copy CSV export mới vào data/incoming

# 2. Đồng bộ
npm run sync

# 3. Tạo backup mã hóa
npm run backup

# 4. Đồng bộ backup lên GitHub
git add backups/
git commit -m "chore: update encrypted data archive"
git push

Không cần chạy lại toàn bộ dữ liệu từ đầu.

7. Kế hoạch triển khai theo từng phase

Mình không khuyên code toàn bộ cùng lúc. Nên chia thành 6 phase để kiểm soát lỗi.

1. Phase 1 – Project Foundation
   - Khởi tạo Node.js project.
   - Thiết lập .gitignore.
   - Cấu hình SQLite.
   - Tạo schema hệ thống.
   - Tạo CLI framework.
   Ưu tiên đầu tiên
2. Phase 2 – CSV Discovery & Mapping
   - Scan 11 nhóm CSV.
   - Phân tích header.
   - Xác định delimiter và encoding.
   - Xác định timestamp, kiểu dữ liệu và khóa định danh.
   - Thiết kế schema cho từng dataset.
3. Phase 3 – Incremental Import Engine
   - SHA-256 file tracking.
   - Record fingerprint.
   - Insert-only.
   - Duplicate detection.
   - Conflict tracking.
   - Transaction và rollback.
4. Phase 4 – Export Engine
   - SQLite → JSON.
   - SQLite → SQL.
   - Export theo dataset.
   - Metadata và timestamp chuẩn hóa.
5. Phase 5 – Encryption & Backup
   - Archive database và JSON.
   - AES-256-GCM.
   - Backup versioning.
   - Restore và integrity verification.
6. Phase 6 – GitHub Integration
   - Backup encrypted.
   - Commit tự động tùy chọn.
   - Push tùy chọn.
   - Kiểm tra trạng thái đồng bộ.

8. Bắt đầu khởi tạo project

Vì bạn đang dùng Windows, mình đề xuất sử dụng PowerShell.

Tại thư mục project hiện tại, chạy:

powershell

npm init -y

npm install better-sqlite3 csv-parse

Chúng ta dùng CommonJS (require) ở giai đoạn đầu để đơn giản hóa việc tổ chức module.

Sau đó cập nhật package.json:

json

{
  "name": "zepp-life-archive",
  "version": "1.0.0",
  "private": true,
  "description": "Personal health data archive for Zepp Life",
  "main": "src/index.js",
  "scripts": {
    "inspect": "node src/cli/inspect.js",
    "sync": "node src/cli/sync.js",
    "export": "node src/cli/export.js",
    "backup": "node src/cli/backup.js"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "better-sqlite3": "^12.0.0",
    "csv-parse": "^6.0.0"
  }
}

Các phiên bản trong ví dụ là mốc khai báo ban đầu; hãy để npm resolve phiên bản tương thích và giữ package-lock.json.

Tạo .gitignore:

gitignore

node_modules/
.env
.env.*

# Raw personal data
data/incoming/
data/database/
data/exports/
data/staging/

# Encrypted backups are allowed in Git
backups/*
!backups/.gitkeep

# Logs
*.log
logs/

# SQLite temporary files
*.db-wal
*.db-shm

# IDE
.vscode/
.idea/

9. Bước tiếp theo: khảo sát dữ liệu thực tế

Mình muốn bắt đầu bằng Phase 1 và Phase 2, chưa tạo schema sức khỏe vội.

Bạn hãy giữ nguyên 11 thư mục CSV hiện tại và gửi mình header cùng 3–5 dòng đầu tiên của mỗi file.

Từ đó chúng ta sẽ xác định:

- Dataset nào có khóa định danh tự nhiên.
- Dataset nào cần fingerprint.
- Dataset nào có quan hệ với dataset khác.
- Những cột nào là timestamp và timezone.
- Có dữ liệu nào được export lặp giữa các file hay không.

Sau khi hoàn thành bước này, chúng ta có thể tạo datasets.json và schema SQLite chính thức.

Đích đến: một project JavaScript mà sau này bạn chỉ cần tải export mới từ Zepp Life, copy vào thư mục dữ liệu, chạy npm run sync, rồi tạo backup mã hóa. Toàn bộ lịch sử dữ liệu được tích lũy mà không bị ghi đè hoặc mất bản ghi cũ.