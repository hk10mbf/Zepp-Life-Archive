# ✅ Frontend Verification Checklist

Làm theo checklist này để verify frontend đã setup đúng.

---

## 📋 Pre-flight Checks

### 1. Node.js Version
```bash
node --version
# Should be: v22.x.x ✅
```

### 2. Dependencies Installed
```bash
# Root dependencies
ls node_modules/ | grep -E "express|cors"
# Should show: express, cors ✅

# Frontend dependencies
cd frontend
ls node_modules/ | grep -E "react|recharts|vite"
# Should show: react, react-dom, recharts, vite ✅
cd ..
```

### 3. Database Exists
```bash
ls -lh data/database/zepp-life.db
# Should show ~45MB file ✅
```

---

## 🧪 Backend Testing

### Test 1: Start Backend
```bash
npm run server
```

**Expected output:**
```
🚀 Zepp Life API Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📡 Running on: http://localhost:3000
📊 API endpoints:
   GET /api/health
   GET /api/dashboard/summary
   ...
```

✅ **Pass if:** Server starts without errors

### Test 2: Health Check
```bash
# In another terminal
curl http://localhost:3000/api/health
```

**Expected output:**
```json
{"status":"ok","timestamp":"2026-12-31T...","database":"connected"}
```

✅ **Pass if:** Returns JSON with status "ok"

### Test 3: Dashboard Summary
```bash
curl http://localhost:3000/api/dashboard/summary
```

**Expected output:**
```json
{
  "date": "2026-12-31",
  "activity": { "date": "...", "steps": 8542, ... },
  "heartRate": { "avg_hr": 72, ... },
  ...
}
```

✅ **Pass if:** Returns JSON with today's data

### Test 4: Weekly Trend
```bash
curl http://localhost:3000/api/dashboard/weekly
```

**Expected output:**
```json
{
  "data": [
    { "date": "2026-12-24", "steps": 7542, ... },
    { "date": "2026-12-25", "steps": 9123, ... },
    ...
  ],
  "summary": { "totalSteps": 58234, ... }
}
```

✅ **Pass if:** Returns array of 7 days

---

## 🎨 Frontend Testing

### Test 1: Start Frontend
```bash
cd frontend
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

✅ **Pass if:** Vite starts on port 5173

### Test 2: Open Browser
Open: http://localhost:5173

**Expected:**
- ✅ Page loads (no blank screen)
- ✅ Navbar shows "🏃‍♂️ Zepp Life Archive"
- ✅ Dashboard button is active (blue)
- ✅ No console errors (F12 → Console)

### Test 3: Dashboard Loads
On dashboard page:

**Expected:**
- ✅ 4 summary cards displayed (Steps, HR, Sleep, Calories)
- ✅ Weekly trend chart visible
- ✅ All-time records section shows
- ✅ Data loads (not stuck on "Loading...")

### Test 4: Summary Cards
Check each card:

**Steps Card:**
- ✅ Shows number (e.g., "8,542")
- ✅ Shows distance subtitle
- ✅ Icon: 👟

**Heart Rate Card:**
- ✅ Shows avg HR with "bpm" unit
- ✅ Shows range (min-max)
- ✅ Icon: ❤️

**Sleep Card:**
- ✅ Shows hours with "hours" unit
- ✅ Shows deep sleep hours
- ✅ Icon: 😴

**Calories Card:**
- ✅ Shows number with "kcal" unit
- ✅ Icon: 🔥

### Test 5: Weekly Chart
Check chart:

- ✅ Chart renders (not empty)
- ✅ X-axis shows days (Mon, Tue, Wed...)
- ✅ Blue line (Steps) visible
- ✅ Orange line (Calories) visible
- ✅ Hover shows tooltip with data

### Test 6: Records Section
Check all-time records:

- ✅ Max Steps card shows
- ✅ Lowest HR card shows
- ✅ Best Sleep card shows
- ✅ Each shows date

### Test 7: Body Measurement
If you have body data:

- ✅ Section displays
- ✅ Weight, BMI shown
- ✅ Optional: Body fat, Muscle percentage

---

## 🔄 Integration Testing

### Test 1: Backend → Frontend Flow
1. ✅ Backend running on :3000
2. ✅ Frontend running on :5173
3. ✅ Dashboard loads data from backend
4. ✅ No CORS errors in console

### Test 2: Hot Reload
1. Edit `frontend/src/pages/Dashboard.jsx`
2. Change title: `<h1>📊 My Dashboard</h1>`
3. Save file
4. ✅ Browser updates automatically (no refresh needed)

### Test 3: Error Handling
1. Stop backend (Ctrl+C in Terminal 1)
2. Refresh frontend
3. ✅ Should show loading spinner or error
4. Restart backend
5. Refresh frontend
6. ✅ Should load data again

---

## 📱 Responsive Testing

### Desktop (>1024px)
- ✅ 4 cards in one row
- ✅ Chart full width
- ✅ All sections visible

### Tablet (768px - 1024px)
- ✅ 2 cards per row
- ✅ Chart responsive
- ✅ No horizontal scroll

### Mobile (<768px)
- ✅ 1 card per column
- ✅ Navbar stacks
- ✅ Chart fits screen
- ✅ No horizontal scroll

**How to test:** Browser DevTools → Toggle device toolbar (Ctrl+Shift+M)

---

## 🐛 Common Issues & Fixes

### Issue 1: "Failed to fetch"
**Symptom:** Dashboard shows error or stuck loading

**Fix:**
```bash
# Check backend is running
curl http://localhost:3000/api/health

# If not, start it:
npm run server
```

### Issue 2: Port 3000 already in use
**Symptom:** Backend fails to start

**Fix:**
```bash
# Windows: Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in src/server/api.js:
const PORT = 3001;
```

### Issue 3: Port 5173 already in use
**Symptom:** Frontend fails to start

**Fix:**
```bash
# Change port in frontend/vite.config.js:
server: { port: 5174 }
```

### Issue 4: No data showing (N/A)
**Symptom:** Cards show "N/A"

**Possible causes:**
1. Database is empty → Run `npm run sync` first
2. No data for today → Check older dates in DB
3. API returning null → Check backend logs

**Fix:**
```bash
# Check database has data
npm run db:info

# Should show records > 0
```

### Issue 5: Blank screen
**Symptom:** Browser shows nothing

**Fix:**
```bash
# Check console for errors (F12)
# Common: React version mismatch

# Reinstall frontend deps:
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Final Checklist

Before considering setup complete:

### Backend
- [ ] `npm run server` starts without errors
- [ ] http://localhost:3000/api/health returns JSON
- [ ] API endpoints return data (not errors)
- [ ] No database connection errors

### Frontend
- [ ] `cd frontend && npm run dev` starts without errors
- [ ] http://localhost:5173 loads page
- [ ] Dashboard displays 4 cards
- [ ] Chart renders with data
- [ ] No console errors (F12)

### Integration
- [ ] Backend + Frontend both running
- [ ] Data flows from API to UI
- [ ] Hot reload works (edit → save → see change)
- [ ] Responsive on mobile (use DevTools)

### Documentation
- [ ] Read START_WEB.md
- [ ] Know how to start both servers
- [ ] Know where to open browser

---

## 🎯 Success Criteria

✅ **All tests pass** → You're ready!  
⚠️ **Some tests fail** → Check "Common Issues" section above  
❌ **Many tests fail** → Review setup steps in WEB_UI_GUIDE.md  

---

## 📸 Expected Result

When everything works, you should see:

```
Terminal 1: Backend running
Terminal 2: Frontend dev server running
Browser: Dashboard with:
  - 4 colorful metric cards
  - Interactive chart with 7 days data
  - All-time records section
  - Body measurement (if available)
  - Smooth, responsive UI
```

---

## 🚀 Next Steps

After verification complete:

1. ✅ **Daily use:** Just run 2 commands, open browser
2. ✅ **Customize:** Edit Dashboard.jsx, add your own charts
3. ✅ **Extend:** Add Analytics page, Timeline view, etc.
4. ✅ **Share:** Show friends your health data dashboard!

---

**Verification complete? Enjoy your dashboard! 🎉**
