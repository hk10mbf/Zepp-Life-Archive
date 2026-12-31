# Documentation

Tài liệu dự án Zepp Life Archive được tổ chức theo cấu trúc sau:

## 📚 Cấu Trúc

```
docs/
├── README.md                    # (file này)
├── guides/                      # Hướng dẫn sử dụng
│   ├── QUICK_START.md          # Quick start guide
│   ├── FRONTEND_GUIDE.md       # Frontend dashboard guide
│   └── API_GUIDE.md            # API endpoints guide
├── migration/                   # Tài liệu migration
│   ├── MONOREPO_MIGRATION.md   # Migration planning
│   ├── MONOREPO_COMPLETE.md    # Migration complete
│   ├── TESTING_COMPLETE.md     # Testing report
│   ├── TEST_RESULTS.md         # Detailed test results
│   └── VERIFICATION.md         # Verification checklist
└── archive/                     # Lưu trữ docs cũ
    └── ...                      # Old/deprecated docs
```

## 🚀 Bắt Đầu

**Người dùng mới:**
- Đọc [QUICK_START.md](guides/QUICK_START.md) để bắt đầu
- Xem [FRONTEND_GUIDE.md](guides/FRONTEND_GUIDE.md) cho dashboard

**Developers:**
- Xem [API_GUIDE.md](guides/API_GUIDE.md) cho API endpoints
- Đọc migration docs trong `migration/` để hiểu cấu trúc

**Migration History:**
- Xem `migration/` folder cho chi tiết quá trình migrate sang monorepo

## 📖 Hướng Dẫn Chính

### [Quick Start Guide](guides/QUICK_START.md)
Hướng dẫn cài đặt và sử dụng cơ bản

### [Frontend Guide](guides/FRONTEND_GUIDE.md)
Sử dụng React dashboard để xem dữ liệu

### [API Guide](guides/API_GUIDE.md)
Chi tiết các API endpoints

## 🔄 Migration Documents

### [Monorepo Migration](migration/MONOREPO_MIGRATION.md)
Kế hoạch và lý do migrate sang monorepo

### [Testing Complete](migration/TESTING_COMPLETE.md)
Báo cáo test đầy đủ sau migration

### [Verification Checklist](migration/VERIFICATION.md)
Checklist xác minh migration thành công

## 📂 Root Documentation

Các file quan trọng ở root project:
- **README.md** - Project overview và commands
- **ORGANIZATION.md** - Project organization
- **PROJECT_STRUCTURE.md** - Code structure details

## 🗂️ Archive

Docs cũ/deprecated được lưu trong `archive/` folder.
