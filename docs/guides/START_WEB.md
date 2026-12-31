# 🚀 Khởi động Web UI

## Cách chạy (2 terminals)

### Terminal 1: Backend API
```bash
npm run server
```

Bạn sẽ thấy:
```
🚀 Zepp Life API Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Running on: http://localhost:3000
```

**Giữ terminal này chạy!**

### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

Bạn sẽ thấy:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Press h + enter to show help
```

### Mở Browser
Truy cập: **http://localhost:5173**

---

## ✅ Checklist

Nếu gặp lỗi, check:

1. ✅ **Backend running?** 
   ```bash
   curl http://localhost:3000/api/health
   # Should return: {"status":"ok",...}
   ```

2. ✅ **Database exists?**
   ```bash
   ls -lh data/database/zepp-life.db
   # Should show ~45MB file
   ```

3. ✅ **Frontend deps installed?**
   ```bash
   cd frontend && ls node_modules/
   # Should have react, recharts, etc.
   ```

---

## 🎯 Lần đầu chạy

Nếu chưa cài frontend deps:
```bash
cd frontend
npm install
cd ..
```

Sau đó chạy 2 terminals như trên.

---

## 🛑 Dừng servers

- **Backend:** `Ctrl+C` trong terminal 1
- **Frontend:** `Ctrl+C` trong terminal 2

---

## 📱 Truy cập

- **Frontend UI:** http://localhost:5173
- **Backend API:** http://localhost:3000/api/health
- **API Docs:** Xem WEB_UI_GUIDE.md

---

**Enjoy! 🎉**
