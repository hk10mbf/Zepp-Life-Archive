# 📑 Mục lục - Zepp Life CSV to SQL Converter

## 🎯 Bắt đầu nhanh

1. **[QUICK_START.md](QUICK_START.md)** - Hướng dẫn nhanh 5 phút
   - Import vào SQLite/MySQL/PostgreSQL
   - Các truy vấn cơ bản
   - Troubleshooting

## 📚 Tài liệu chính

### Hướng dẫn sử dụng
- **[README.md](README.md)** - Tài liệu đầy đủ về project
  - Cấu trúc 11 bảng dữ liệu
  - Hướng dẫn cài đặt và sử dụng
  - Ví dụ truy vấn SQL
  
- **[SUMMARY.md](SUMMARY.md)** - Tóm tắt kỹ thuật
  - Schema đầy đủ của tất cả bảng
  - Thống kê dữ liệu
  - Phân tích cấu trúc

### Tài liệu tham khảo
- **[suggest-from-chatGPT.md](suggest-from-chatGPT.md)** - Kiến trúc ban đầu
  - Append-only Data Pipeline
  - Các nguyên tắc thiết kế
  - Roadmap tương lai

## 🔧 Scripts & Tools

### Scripts chính
- **[convert-csv-to-sql.js](convert-csv-to-sql.js)** - Script chuyển đổi CSV → SQL
  - Xử lý BOM tự động
  - Mapping 11 loại dataset
  - Generate CREATE TABLE + INSERT statements
  
- **[test-sql.js](test-sql.js)** - Script kiểm tra file SQL
  - Phân tích cấu trúc SQL
  - Thống kê số lượng bảng và records
  - Validation

### Truy vấn mẫu
- **[example-queries.sql](example-queries.sql)** - 50+ câu SQL mẫu
  - Phân tích hoạt động hàng ngày
  - Thống kê nhịp tim
  - Phân tích giấc ngủ
  - Lịch sử cân nặng
  - Tương quan dữ liệu

## 📊 Dữ liệu đầu ra

### File chính
- **[zepp-life-data.sql](zepp-life-data.sql)** - File SQL output (84 MB)
  - 11 bảng
  - 838,017 bản ghi
  - INSERT OR IGNORE để tránh duplicate

### Cấu trúc dữ liệu (11 bảng)

| # | Bảng | Records | Mô tả |
|---|------|---------|-------|
| 1 | `activity` | 2,189 | Hoạt động hàng ngày |
| 2 | `activity_minute` | 55,846 | Hoạt động từng phút |
| 3 | `activity_stage` | 3,630 | Các giai đoạn hoạt động |
| 4 | `body` | 10 | Số đo cơ thể |
| 5 | `health_data` | 0 | Số đo sức khỏe (trống) |
| 6 | `heartrate` | 31 | Nhịp tim thủ công |
| 7 | `heartrate_auto` | 568,979 | Nhịp tim tự động |
| 8 | `sleep` | 2,189 | Giấc ngủ hàng ngày |
| 9 | `sleep_minute` | 205,130 | Chi tiết giấc ngủ từng phút |
| 10 | `sport` | 12 | Hoạt động thể thao |
| 11 | `user` | 1 | Thông tin người dùng |

## 🚀 Lệnh npm

```bash
# Chuyển đổi CSV sang SQL
npm run convert

# Kiểm tra file SQL
npm run test

# Xem trợ giúp
npm run help
```

## 📂 Cấu trúc thư mục

```
.
├── ACTIVITY/                    # CSV gốc - Hoạt động
├── ACTIVITY_MINUTE/            # CSV gốc - Hoạt động từng phút
├── ACTIVITY_STAGE/             # CSV gốc - Giai đoạn hoạt động
├── BODY/                       # CSV gốc - Cân nặng
├── HEALTH_DATA/                # CSV gốc - Sức khỏe
├── HEARTRATE/                  # CSV gốc - Nhịp tim
├── HEARTRATE_AUTO/             # CSV gốc - Nhịp tim tự động
├── SLEEP/                      # CSV gốc - Giấc ngủ
├── SLEEP_MINUTE/               # CSV gốc - Chi tiết giấc ngủ
├── SPORT/                      # CSV gốc - Thể thao
├── USER/                       # CSV gốc - Người dùng
│
├── convert-csv-to-sql.js       # Script chuyển đổi chính
├── test-sql.js                 # Script kiểm tra
├── example-queries.sql         # 50+ truy vấn mẫu
├── zepp-life-data.sql          # Output SQL (84 MB)
│
├── package.json                # Node.js dependencies
├── package-lock.json           # Lock file
├── .gitignore                  # Bảo vệ dữ liệu cá nhân
│
├── INDEX.md                    # Mục lục này
├── QUICK_START.md              # Hướng dẫn nhanh
├── README.md                   # Tài liệu đầy đủ
├── SUMMARY.md                  # Tóm tắt kỹ thuật
└── suggest-from-chatGPT.md     # Kiến trúc tham khảo
```

## 🎓 Học & Phát triển

### Nếu bạn mới bắt đầu
1. Đọc [QUICK_START.md](QUICK_START.md)
2. Import SQL vào SQLite
3. Chạy các query trong [example-queries.sql](example-queries.sql)

### Nếu muốn tùy chỉnh
1. Đọc [README.md](README.md) để hiểu cấu trúc
2. Xem [convert-csv-to-sql.js](convert-csv-to-sql.js) để chỉnh sửa mapping
3. Tham khảo [suggest-from-chatGPT.md](suggest-from-chatGPT.md) cho kiến trúc tương lai

### Nếu gặp vấn đề
1. Chạy `npm run test` để kiểm tra file SQL
2. Xem phần Troubleshooting trong [QUICK_START.md](QUICK_START.md)
3. Kiểm tra [.gitignore](.gitignore) cho bảo mật

## 🔐 Bảo mật

**⚠️ QUAN TRỌNG:**

Các file sau chứa dữ liệu cá nhân và **KHÔNG NÊN** commit lên Git:

- ❌ `*.csv` - File CSV gốc từ Zepp Life
- ❌ `zepp-life-data.sql` - File SQL output
- ❌ `*.db` - Database files

File [.gitignore](.gitignore) đã được cấu hình để bảo vệ những file này.

## 📈 Thống kê Project

- **Tổng dữ liệu**: 838,017 records
- **Kích thước SQL**: ~84 MB
- **Thời gian dữ liệu**: 2021-01-01 → 2026-12-31
- **Số bảng**: 11 tables
- **Database hỗ trợ**: SQLite, MySQL, PostgreSQL

## 💡 Tips & Tricks

### Nén file SQL
```bash
gzip -k zepp-life-data.sql
# Output: zepp-life-data.sql.gz (~10-15 MB)
```

### Backup SQLite database
```bash
sqlite3 zepp-life.db ".backup zepp-backup.db"
```

### Export sang JSON
```bash
sqlite3 zepp-life.db ".mode json" ".output export.json" "SELECT * FROM activity;"
```

### Xem thống kê nhanh
```bash
npm run test
```

## 🔗 Liên kết nhanh

| Mục đích | File | Mô tả |
|----------|------|-------|
| **Bắt đầu** | [QUICK_START.md](QUICK_START.md) | 5 phút để chạy được |
| **Tài liệu** | [README.md](README.md) | Hướng dẫn đầy đủ |
| **Truy vấn** | [example-queries.sql](example-queries.sql) | Copy & paste queries |
| **Kỹ thuật** | [SUMMARY.md](SUMMARY.md) | Schema và phân tích |
| **Kiến trúc** | [suggest-from-chatGPT.md](suggest-from-chatGPT.md) | Design patterns |

## 🆘 Cần giúp đỡ?

1. **Import không được?** → Xem [QUICK_START.md](QUICK_START.md) phần Troubleshooting
2. **Muốn thêm field?** → Chỉnh sửa `DATASETS` trong [convert-csv-to-sql.js](convert-csv-to-sql.js)
3. **SQL query không chạy?** → Thử các mẫu trong [example-queries.sql](example-queries.sql)
4. **File quá lớn?** → Xem phần "Nén file SQL" trong [QUICK_START.md](QUICK_START.md)

---

**Version**: 1.0.0  
**Ngày tạo**: 2026-12-31  
**Node.js**: >= 14.0.0
