# 🎨 Web UI Guide - Zepp Life Archive

Frontend dashboard để xem data trực quan với charts và statistics.

## 🚀 Quick Start

### Step 1: Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### Step 2: Start Backend API

```bash
# Terminal 1
npm run server
```

Bạn sẽ thấy:
```
🚀 Zepp Life API Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Running on: http://localhost:3000
📊 API endpoints:
   GET /api/health
   GET /api/dashboard/summary
   ...
```

### Step 3: Start Frontend (Terminal mới)

```bash
# Terminal 2
cd frontend
npm run dev
```

Bạn sẽ thấy:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 4: Open Browser

Mở **http://localhost:5173**

---

## 📊 Dashboard Features

### Today's Summary (Cards)
- 👟 **Steps** - Today's step count + distance
- ❤️ **Heart Rate** - Average, min, max
- 😴 **Sleep** - Last night's sleep hours + deep sleep
- 🔥 **Calories** - Active burn

### Weekly Trend (Chart)
- Last 7 days steps & calories
- Interactive line chart
- Summary statistics

### All-Time Records
- 🏆 Max steps day
- ❤️ Lowest resting heart rate
- 😴 Best sleep night

### Latest Body Measurement
- ⚖️ Weight, BMI, Body Fat%, Muscle%

---

## 🛠️ Development

### File Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── client.js           # API calls
│   ├── components/
│   │   ├── cards/
│   │   │   ├── SummaryCard.jsx # Metric card
│   │   │   └── SummaryCard.css
│   │   └── charts/
│   │       └── WeeklyChart.jsx # Recharts wrapper
│   ├── hooks/
│   │   └── useHealthData.js    # Custom data fetching hook
│   ├── pages/
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   └── Dashboard.css
│   ├── App.jsx                 # Root component
│   ├── App.css
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles
├── index.html
├── vite.config.js              # Vite config (proxy to :3000)
└── package.json
```

### API Endpoints Used

```javascript
GET /api/dashboard/summary    // Today's data
GET /api/dashboard/weekly     // 7 days trend
GET /api/stats/overview       // All-time records
```

### Add New Feature

1. **Add API endpoint** in `src/server/api.js`
2. **Add API method** in `frontend/src/api/client.js`
3. **Create component** in `frontend/src/components/`
4. **Use in page** `frontend/src/pages/Dashboard.jsx`

---

## 🎨 Customization

### Change Colors

Edit `frontend/src/components/cards/SummaryCard.css`:

```css
.summary-card-blue { border-left-color: #3b82f6; }
.summary-card-red { border-left-color: #ef4444; }
/* Add your colors */
```

### Change Chart Style

Edit `frontend/src/components/charts/WeeklyChart.jsx`:

```jsx
<Line 
  dataKey="steps" 
  stroke="#3b82f6"      // Change color
  strokeWidth={3}        // Change thickness
/>
```

---

## 📱 Responsive Design

Dashboard tự động adapt cho:
- 🖥️ Desktop (1400px+)
- 💻 Laptop (1024px - 1400px)
- 📱 Tablet (768px - 1024px)
- 📱 Mobile (< 768px)

---

## 🐛 Troubleshooting

### "Failed to fetch" error

**Problem:** Frontend không connect được backend

**Solution:**
```bash
# Check backend đang chạy
curl http://localhost:3000/api/health

# Nếu không chạy:
npm run server
```

### Port 5173 already in use

**Solution:**
```bash
# Kill process trên port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Or change port in vite.config.js:
server: { port: 5174 }
```

### Missing dependencies

**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 🚀 Build for Production (Optional)

```bash
cd frontend
npm run build
# → Creates frontend/dist/ folder

# Preview production build
npm run preview
```

---

## 📋 npm Scripts

### Root level
```bash
npm run server              # Start API server
npm run frontend:install    # Install frontend deps
npm run frontend:dev        # Start frontend dev server
npm run frontend:build      # Build frontend for production
```

### Inside frontend/
```bash
npm run dev                 # Development server
npm run build               # Production build
npm run preview             # Preview production build
```

---

## 🎯 Next Steps

Dashboard đã hoàn chỉnh với:
- ✅ Real-time data from SQLite
- ✅ Interactive charts
- ✅ Responsive design
- ✅ Fast development with Vite

**Coming soon (nếu cần):**
- 📈 Analytics page (detailed charts)
- 📅 Timeline page (activity timeline)
- 📋 Data Explorer (table view with filters)
- 🌙 Dark mode toggle
- 📊 More chart types

---

## 💡 Tips

1. **Keep backend running** - Frontend cần backend API
2. **Hot reload works** - Edit code, see changes instantly
3. **Data is real** - All charts show your actual SQLite data
4. **No internet needed** - 100% local, no external APIs

---

**Enjoy your health data dashboard! 🎉**
