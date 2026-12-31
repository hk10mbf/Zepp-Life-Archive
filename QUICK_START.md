# 🚀 Hướng dẫn nhanh - Zepp Life CSV to SQL

## ✅ Đã hoàn thành

File SQL đã được tạo sẵn: **`zepp-life-data.sql`** (84 MB, 838,017 bản ghi)

## 📦 Các file quan trọng

```
zepp-life-data.sql          ← File SQL chính (ĐÃ TẠO XONG)
convert-csv-to-sql.js       ← Script chuyển đổi
test-sql.js                 ← Script kiểm tra
README.md                   ← Hướng dẫn chi tiết
SUMMARY.md                  ← Tóm tắt dự án
```

## 🎯 Bước tiếp theo

### 1️⃣ Import vào SQLite (Khuyên dùng)

```bash
# Tạo database mới
sqlite3 zepp-life.db < zepp-life-data.sql

# Kiểm tra
sqlite3 zepp-life.db "SELECT COUNT(*) FROM activity;"
```

### 2️⃣ Import vào MySQL

```bash
# Tạo database trước
mysql -u root -p -e "CREATE DATABASE zepp_life CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import dữ liệu
mysql -u root -p zepp_life < zepp-life-data.sql

# Kiểm tra
mysql -u root -p zepp_life -e "SELECT COUNT(*) FROM activity;"
```

### 3️⃣ Import vào PostgreSQL

```bash
# Tạo database trước
createdb zepp_life

# Import dữ liệu
psql -U postgres -d zepp_life -f zepp-life-data.sql

# Kiểm tra
psql -U postgres -d zepp_life -c "SELECT COUNT(*) FROM activity;"
```

## 📊 Truy vấn nhanh

### Xem tổng quan
```sql
-- Tất cả các bảng
SELECT 'activity' as table_name, COUNT(*) as records FROM activity
UNION ALL
SELECT 'heartrate_auto', COUNT(*) FROM heartrate_auto
UNION ALL
SELECT 'sleep', COUNT(*) FROM sleep
UNION ALL
SELECT 'body', COUNT(*) FROM body;
```

### Hoạt động gần nhất
```sql
SELECT date, steps, distance, calories
FROM activity
ORDER BY date DESC
LIMIT 10;
```

### Nhịp tim trung bình hôm nay
```sql
SELECT 
    date,
    AVG(heartRate) as avg_hr,
    MIN(heartRate) as min_hr,
    MAX(heartRate) as max_hr
FROM heartrate_auto
WHERE date = (SELECT MAX(date) FROM heartrate_auto)
GROUP BY date;
```

### Giấc ngủ tuần này
```sql
SELECT 
    date,
    (deepSleepTime + shallowSleepTime) / 60.0 as total_hours,
    deepSleepTime / 60.0 as deep_hours
FROM sleep
ORDER BY date DESC
LIMIT 7;
```

## 🔄 Nếu có CSV mới

Khi có export mới từ Zepp Life:

```bash
# 1. Copy các file CSV mới vào thư mục tương ứng
# 2. Chạy lại script chuyển đổi
npm run convert

# 3. Import lại vào database
sqlite3 zepp-life.db < zepp-life-data.sql
```

**Lưu ý**: `INSERT OR IGNORE` sẽ tự động bỏ qua dữ liệu trùng lặp.

## 🧪 Kiểm tra file SQL

```bash
npm run test
```

Output:
```
📊 Tìm thấy 11 bảng
📈 Tổng số: 838,017 statements
✅ Tất cả kiểm tra đều pass
```

## 📂 Cấu trúc dữ liệu

| Bảng              | Khóa chính          | Số bản ghi |
|-------------------|---------------------|------------|
| activity          | date                | 2,189      |
| activity_minute   | date, time          | 55,846     |
| activity_stage    | date, start, stop   | 3,630      |
| body              | time                | 10         |
| heartrate         | time                | 31         |
| heartrate_auto    | date, time          | 568,979    |
| sleep             | date                | 2,189      |
| sleep_minute      | date, time          | 205,130    |
| sport             | startTime           | 12         |
| user              | userId              | 1          |
| health_data       | date, time          | 0          |

## ⚠️ Lưu ý bảo mật

**KHÔNG ĐƯỢC** commit các file sau lên Git:
- ❌ `*.csv` - File CSV gốc
- ❌ `zepp-life-data.sql` - File SQL
- ❌ `*.db` - Database files

Các file này đã được thêm vào `.gitignore`

## 💡 Mẹo

### Nén file SQL để lưu trữ
```bash
# Nén bằng gzip
gzip -k zepp-life-data.sql
# Tạo file: zepp-life-data.sql.gz (~10-15 MB)
```

### Backup database SQLite
```bash
sqlite3 zepp-life.db ".backup zepp-life-backup.db"
```

### Export sang JSON
```bash
sqlite3 zepp-life.db ".mode json" ".output data.json" "SELECT * FROM activity;"
```

## 📚 Tài liệu đầy đủ

- **README.md** - Hướng dẫn chi tiết
- **SUMMARY.md** - Tóm tắt kỹ thuật
- **suggest-from-chatGPT.md** - Kiến trúc tham khảo

## 🆘 Gặp vấn đề?

### File SQL quá lớn không import được
```bash
# Dùng split để chia nhỏ
split -l 100000 zepp-life-data.sql zepp-part-

# Import từng phần
for file in zepp-part-*; do
    sqlite3 zepp-life.db < $file
done
```

### Lỗi encoding
```bash
# Chuyển sang UTF-8 nếu cần
iconv -f ISO-8859-1 -t UTF-8 zepp-life-data.sql > zepp-life-utf8.sql
```

---

**Chúc bạn phân tích dữ liệu sức khỏe thành công! 💪**
