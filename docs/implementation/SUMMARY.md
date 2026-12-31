# Tóm tắt dự án Zepp Life CSV to SQL

## ✅ Hoàn thành

Đã chuyển đổi thành công **838,017 bản ghi** từ 11 file CSV sang một file SQL duy nhất.

## 📊 Thống kê

### File đầu ra
- **Tên file**: `zepp-life-data.sql`
- **Kích thước**: ~84 MB
- **Số dòng**: 838,183 dòng

### Dữ liệu theo bảng

| Bảng              | Số bản ghi | Mô tả                           |
|-------------------|------------|--------------------------------|
| heartrate_auto    | 568,979    | Nhịp tim tự động từng phút     |
| sleep_minute      | 205,130    | Chi tiết giấc ngủ từng phút    |
| activity_minute   | 55,846     | Hoạt động từng phút            |
| activity_stage    | 3,630      | Các giai đoạn hoạt động        |
| activity          | 2,189      | Hoạt động hàng ngày            |
| sleep             | 2,189      | Thống kê giấc ngủ hàng ngày    |
| heartrate         | 31         | Nhịp tim đo thủ công           |
| sport             | 12         | Hoạt động thể thao             |
| body              | 10         | Số đo cơ thể                   |
| user              | 1          | Thông tin người dùng           |
| health_data       | 0          | Số đo sức khỏe (trống)         |
| **TỔNG**          | **838,017**| **11 bảng**                    |

## 🗂️ Cấu trúc bảng

### 1. activity (Hoạt động hàng ngày)
```sql
CREATE TABLE activity (
  date TEXT PRIMARY KEY,
  steps INTEGER,
  distance REAL,
  runDistance REAL,
  calories INTEGER
);
```

### 2. activity_minute (Hoạt động từng phút)
```sql
CREATE TABLE activity_minute (
  date TEXT,
  time TEXT,
  steps INTEGER,
  PRIMARY KEY (date, time)
);
```

### 3. activity_stage (Các giai đoạn hoạt động)
```sql
CREATE TABLE activity_stage (
  date TEXT,
  start TEXT,
  stop TEXT,
  distance REAL,
  calories INTEGER,
  steps INTEGER,
  PRIMARY KEY (date, start, stop)
);
```

### 4. body (Số đo cơ thể)
```sql
CREATE TABLE body (
  time TEXT PRIMARY KEY,
  weight REAL,
  height REAL,
  bmi REAL,
  fatRate REAL,
  bodyWaterRate REAL,
  boneMass REAL,
  metabolism REAL,
  muscleRate REAL,
  visceralFat INTEGER
);
```

### 5. heartrate (Nhịp tim thủ công)
```sql
CREATE TABLE heartrate (
  time TEXT PRIMARY KEY,
  heartRate INTEGER
);
```

### 6. heartrate_auto (Nhịp tim tự động)
```sql
CREATE TABLE heartrate_auto (
  date TEXT,
  time TEXT,
  heartRate INTEGER,
  PRIMARY KEY (date, time)
);
```

### 7. sleep (Giấc ngủ hàng ngày)
```sql
CREATE TABLE sleep (
  date TEXT PRIMARY KEY,
  deepSleepTime INTEGER,
  shallowSleepTime INTEGER,
  wakeTime INTEGER,
  start TEXT,
  stop TEXT,
  REMTime INTEGER,
  naps TEXT
);
```

### 8. sleep_minute (Chi tiết giấc ngủ từng phút)
```sql
CREATE TABLE sleep_minute (
  date TEXT,
  time TEXT,
  stage TEXT,
  hr INTEGER,
  respiratory_rate REAL,
  PRIMARY KEY (date, time)
);
```

### 9. sport (Các hoạt động thể thao)
```sql
CREATE TABLE sport (
  type INTEGER,
  startTime TEXT PRIMARY KEY,
  "sportTime(s)" REAL,
  "maxPace(/meter)" REAL,
  "minPace(/meter)" REAL,
  "distance(m)" REAL,
  "avgPace(/meter)" REAL,
  "calories(kcal)" REAL
);
```

### 10. user (Thông tin người dùng)
```sql
CREATE TABLE user (
  userId INTEGER PRIMARY KEY,
  gender INTEGER,
  height REAL,
  weight REAL,
  nickName TEXT,
  avatar TEXT,
  birthday TEXT
);
```

### 11. health_data (Số đo sức khỏe)
```sql
CREATE TABLE health_data (
  date TEXT,
  time TEXT,
  arm REAL,
  calf REAL,
  chest REAL,
  hip REAL,
  thigh REAL,
  waist REAL,
  PRIMARY KEY (date, time)
);
```

## 🚀 Cách sử dụng

### Chuyển đổi lại (nếu có CSV mới)
```bash
npm run convert
```

### Phân tích file SQL
```bash
npm run test
```

### Import vào database

**SQLite:**
```bash
sqlite3 zepp-life.db < zepp-life-data.sql
```

**MySQL:**
```bash
mysql -u username -p database_name < zepp-life-data.sql
```

**PostgreSQL:**
```bash
psql -U username -d database_name -f zepp-life-data.sql
```

## 📝 Các truy vấn hữu ích

### Tổng số bước mỗi ngày (7 ngày gần nhất)
```sql
SELECT date, steps, calories 
FROM activity 
ORDER BY date DESC 
LIMIT 7;
```

### Nhịp tim trung bình theo ngày
```sql
SELECT 
  date,
  ROUND(AVG(heartRate), 1) as avg_hr,
  MIN(heartRate) as min_hr,
  MAX(heartRate) as max_hr,
  COUNT(*) as measurements
FROM heartrate_auto
GROUP BY date
ORDER BY date DESC
LIMIT 30;
```

### Thống kê giấc ngủ
```sql
SELECT 
  date,
  ROUND((deepSleepTime + shallowSleepTime) / 60.0, 1) as total_hours,
  ROUND(deepSleepTime / 60.0, 1) as deep_hours,
  ROUND(REMTime / 60.0, 1) as rem_hours
FROM sleep
WHERE deepSleepTime > 0
ORDER BY date DESC
LIMIT 30;
```

### Lịch sử cân nặng và BMI
```sql
SELECT 
  time,
  weight,
  bmi,
  ROUND(weight / POWER(height/100, 2), 1) as calculated_bmi
FROM body
ORDER BY time DESC;
```

### Tổng thời gian thể thao theo loại
```sql
SELECT 
  type,
  COUNT(*) as sessions,
  ROUND(SUM("sportTime(s)") / 3600.0, 1) as total_hours,
  ROUND(SUM("distance(m)") / 1000.0, 1) as total_km,
  ROUND(SUM("calories(kcal)"), 0) as total_calories
FROM sport
GROUP BY type
ORDER BY sessions DESC;
```

### Phân tích hoạt động theo giờ trong ngày
```sql
SELECT 
  SUBSTR(time, 1, 2) as hour,
  COUNT(*) as activities,
  SUM(steps) as total_steps
FROM activity_minute
GROUP BY hour
ORDER BY hour;
```

## 🔒 Bảo mật

**⚠️ LƯU Ý QUAN TRỌNG:**

File SQL chứa dữ liệu sức khỏe cá nhân. **KHÔNG ĐƯỢC COMMIT** lên Git hoặc chia sẻ công khai.

Các file được `.gitignore`:
- `*.csv` - File CSV gốc
- `zepp-life-data.sql` - File SQL đầu ra
- `*.db` - Database files

## 📚 Tài liệu tham khảo

- Dựa trên gợi ý từ ChatGPT trong `suggest-from-chatGPT.md`
- Kiến trúc: Append-only Data Pipeline
- Primary Key được thiết kế để tránh duplicate
- Sử dụng `INSERT OR IGNORE` để import an toàn

## ✨ Tính năng chính

- ✅ Tự động xử lý BOM trong CSV
- ✅ Chuyển đổi NULL values đúng cách
- ✅ Escape column names có ký tự đặc biệt
- ✅ Primary key phù hợp với từng loại dữ liệu
- ✅ INSERT OR IGNORE để tránh lỗi duplicate
- ✅ Compatible với SQLite, MySQL, PostgreSQL

## 📅 Phạm vi dữ liệu

- **Thời gian**: 2021-01-01 đến 2026-12-31
- **Người dùng**: 1 người (ID: 5057868067)
- **Dữ liệu liên tục**: Nhịp tim tự động (568,979 mẫu), giấc ngủ chi tiết (205,130 phút)

---

**Ngày tạo**: 2026-12-31  
**Version**: 1.0.0
