# API Endpoints Guide

Backend API server cung cấp RESTful endpoints để truy vấn dữ liệu Zepp Life.

## 🚀 Starting Server

```bash
# Backend only
yarn server

# Backend + Frontend
yarn dev
```

**Server URL:** `http://localhost:3000`

---

## 📡 Endpoints

### 1. Health Check

**GET** `/api/health`

Kiểm tra trạng thái server và database.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-12-31T06:00:00.000Z",
  "database": "connected"
}
```

---

### 2. Dashboard Summary

**GET** `/api/dashboard/summary`

Tổng quan các chỉ số chính trong ngày hôm nay.

**Response:**
```json
{
  "date": "2026-12-31",
  "activity": {
    "steps": 8532,
    "distance": 5421,
    "calories": 234
  },
  "heartRate": {
    "avg_hr": 72,
    "min_hr": 48,
    "max_hr": 145,
    "count": 1440
  },
  "sleep": {
    "total": 456,
    "deep": 120,
    "light": 280,
    "wake": 56
  },
  "body": {
    "weight": 65.5,
    "bmi": 22.3
  }
}
```

---

### 3. Weekly Dashboard

**GET** `/api/dashboard/weekly`

Dữ liệu tổng hợp 7 ngày gần nhất.

**Response:**
```json
{
  "week": {
    "start": "2026-12-25",
    "end": "2026-12-31"
  },
  "activity": {
    "total_steps": 54234,
    "avg_steps": 7747,
    "total_distance": 34567,
    "total_calories": 1543
  },
  "sleep": {
    "avg_duration": 445,
    "avg_deep": 115,
    "nights": 7
  },
  "heartRate": {
    "avg": 71,
    "resting": 52
  }
}
```

---

### 4. Activity Range

**GET** `/api/activity/range?from=YYYY-MM-DD&to=YYYY-MM-DD`

Lấy dữ liệu hoạt động trong khoảng thời gian.

**Query Parameters:**
- `from` (required): Start date (YYYY-MM-DD)
- `to` (required): End date (YYYY-MM-DD)

**Example:**
```
GET /api/activity/range?from=2026-12-01&to=2026-12-31
```

**Response:**
```json
[
  {
    "date": "2026-12-01",
    "steps": 8234,
    "distance": 5321,
    "runDistance": 1200,
    "calories": 245
  },
  {
    "date": "2026-12-02",
    "steps": 9456,
    "distance": 6123,
    "runDistance": 1500,
    "calories": 287
  }
]
```

---

### 5. Heart Rate Range

**GET** `/api/heartrate/range?from=YYYY-MM-DD&to=YYYY-MM-DD`

Lấy dữ liệu nhịp tim trong khoảng thời gian.

**Query Parameters:**
- `from` (required): Start date (YYYY-MM-DD)
- `to` (required): End date (YYYY-MM-DD)

**Example:**
```
GET /api/heartrate/range?from=2026-12-01&to=2026-12-31
```

**Response:**
```json
[
  {
    "date": "2026-12-01",
    "avg_hr": 72,
    "min_hr": 48,
    "max_hr": 145,
    "readings": 1440
  },
  {
    "date": "2026-12-02",
    "avg_hr": 71,
    "min_hr": 50,
    "max_hr": 138,
    "readings": 1432
  }
]
```

---

### 6. Sleep Range

**GET** `/api/sleep/range?from=YYYY-MM-DD&to=YYYY-MM-DD`

Lấy dữ liệu giấc ngủ trong khoảng thời gian.

**Query Parameters:**
- `from` (required): Start date (YYYY-MM-DD)
- `to` (required): End date (YYYY-MM-DD)

**Example:**
```
GET /api/sleep/range?from=2026-12-01&to=2026-12-31
```

**Response:**
```json
[
  {
    "date": "2026-12-01",
    "start": "2026-12-01 23:30:00",
    "stop": "2026-12-02 07:15:00",
    "deep": 120,
    "light": 280,
    "wake": 65,
    "total": 465
  }
]
```

---

### 7. Activity Heatmap

**GET** `/api/activity/heatmap?days=30`

Heatmap số bước mỗi ngày (cho biểu đồ).

**Query Parameters:**
- `days` (optional): Number of days (default: 30)

**Example:**
```
GET /api/activity/heatmap?days=90
```

**Response:**
```json
[
  {
    "date": "2026-12-01",
    "steps": 8234,
    "level": "medium"
  },
  {
    "date": "2026-12-02",
    "steps": 12456,
    "level": "high"
  }
]
```

**Levels:**
- `very_low`: < 2000 steps
- `low`: 2000-5000 steps
- `medium`: 5000-10000 steps
- `high`: > 10000 steps

---

### 8. Statistics Overview

**GET** `/api/stats/overview`

Thống kê tổng quan các records đáng chú ý.

**Response:**
```json
{
  "records": {
    "maxSteps": {
      "date": "2026-03-27",
      "steps": 34434
    },
    "minRestingHR": {
      "date": "2021-05-22",
      "min_hr": 40
    },
    "bestSleep": {
      "date": "2026-11-22",
      "total": 1146
    }
  },
  "counts": {
    "activity_days": 2189,
    "hr_readings": 568979,
    "sleep_nights": 2189,
    "sport_sessions": 12
  }
}
```

---

### 9. Body History

**GET** `/api/body/history?limit=30`

Lịch sử cân nặng và số đo cơ thể.

**Query Parameters:**
- `limit` (optional): Number of records (default: 30)

**Example:**
```
GET /api/body/history?limit=10
```

**Response:**
```json
[
  {
    "time": "2026-12-31 08:30:00",
    "weight": 65.5,
    "height": 170.0,
    "bmi": 22.7,
    "fatRate": 18.5,
    "bodyWaterRate": 55.2,
    "boneMass": 2.8,
    "metabolism": 1456,
    "muscleRate": 42.3,
    "visceralFat": 5
  }
]
```

---

### 10. Sport Sessions

**GET** `/api/sport/sessions?limit=20`

Các buổi tập thể thao đã ghi nhận.

**Query Parameters:**
- `limit` (optional): Number of records (default: 20)

**Example:**
```
GET /api/sport/sessions?limit=5
```

**Response:**
```json
{
  "data": [
    {
      "type": 1,
      "startTime": "2020-10-09 20:48:30+0000",
      "sportTimeSec": 13786,
      "distanceM": 3200,
      "avgPacePerM": 4.306,
      "caloriesKcal": 2
    }
  ]
}
```

---

### 11. Date Range Metadata

**GET** `/api/meta/date-range`

Khoảng thời gian của dữ liệu có sẵn — trả về cả flat fields (activity, backward compatible) lẫn per-dataset ranges (`firstDate`/`lastDate`/`count`) cho `activity`, `heartRate`, `sleep`, `body`, `sport`. FE dùng các key này để chọn default date range theo last date thực của từng dataset.

**Response:**
```json
{
  "first_date": "2021-01-01",
  "last_date": "2026-12-31",
  "total_days": 2189,
  "activity":    { "firstDate": "2021-01-01", "lastDate": "2026-12-31", "count": 2189 },
  "heartRate":   { "firstDate": "2021-01-01", "lastDate": "2022-05-15", "count": 568979 },
  "sleep":       { "firstDate": "2021-01-01", "lastDate": "2026-12-31", "count": 2189 },
  "body":        { "firstDate": "2020-11-10", "lastDate": "2023-05-07", "count": 10 },
  "sport":       { "firstDate": "2020-10-09", "lastDate": "2024-05-28", "count": 12 }
}
```

> Lưu ý: `heartRate` chỉ có data đến 2022-05-15; `sleep.date` trong DB là `DD-MM-YY` nên API normalize sang ISO.

---

### 12. Activity Minute Data

**GET** `/api/activity/minute?date=YYYY-MM-DD`

Steps theo từng phút trong ngày. `date` optional — mặc định trả về ngày mới nhất có data (minute-level chỉ cover ~2021-01 → 2022-05).

**Response:**
```json
{
  "date": "2022-05-15",
  "data": [
    { "time": "00:00", "steps": 0 },
    { "time": "00:01", "steps": 12 }
  ]
}
```

---

### 13. Sleep Minute Stages

**GET** `/api/sleep/minutes?date=YYYY-MM-DD`

Sleep stage (DEEP/LIGHT/WAKE) + heart rate theo từng phút. `date` optional — mặc định ngày mới nhất có data.

**Response:**
```json
{
  "date": "2022-05-16",
  "data": [
    { "time": "01:06", "stage": "LIGHT", "hr": 62 },
    { "time": "01:07", "stage": "DEEP", "hr": 55 }
  ]
}
```

---

## 🔧 Development

### CORS

CORS được enable cho tất cả origins trong development mode.

Production nên configure CORS cụ thể:
```javascript
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

### Error Handling

Tất cả endpoints trả về error format:
```json
{
  "error": "Error message here"
}
```

HTTP status codes:
- `200` - Success
- `400` - Bad request (missing parameters)
- `500` - Server error

---

## 📊 Database Schema

API truy vấn trực tiếp từ SQLite database với schema:

**Data Tables:**
- `activity` - Hoạt động hàng ngày
- `activity_minute` - Hoạt động từng phút
- `activity_stage` - Các giai đoạn hoạt động
- `body` - Số đo cơ thể
- `heartrate` - Nhịp tim thủ công
- `heartrate_auto` - Nhịp tim tự động
- `sleep` - Giấc ngủ
- `sleep_minute` - Giấc ngủ từng phút
- `sport` - Các buổi tập
- `user` - Thông tin người dùng

**System Tables:**
- `imported_files` - File tracking
- `import_batches` - Import batches
- `import_conflicts` - Conflicts
- `dataset_registry` - Dataset metadata

---

## 🧪 Testing

Test API endpoints:
```bash
# Health check
curl http://localhost:3000/api/health

# Dashboard summary
curl http://localhost:3000/api/dashboard/summary

# Activity range
curl "http://localhost:3000/api/activity/range?from=2026-12-01&to=2026-12-31"

# Stats overview
curl http://localhost:3000/api/stats/overview
```

---

## 📝 Notes

- Tất cả dates sử dụng format `YYYY-MM-DD`
- Timestamps sử dụng ISO 8601 format
- Distance đơn vị: meters
- Duration đơn vị: minutes
- Weight đơn vị: kg
- Height đơn vị: cm

---

## 🔗 Related

- [Quick Start Guide](QUICK_START.md) - Setup và installation
- [Frontend Guide](FRONTEND_GUIDE.md) - Dashboard UI
- Backend code: `packages/backend/server/api.js`
