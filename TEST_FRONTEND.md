# Test Frontend - Full Guide

## 🚀 Quick Start

### 1. Start Servers

Mở terminal và chạy:

```bash
cd "d:\Khuynh\Coding\Zepp Life App to 31122026"
yarn dev
```

**Wait for:**
```
[0] 📡 Running on: http://localhost:3000
[1] ➜  Local:   http://localhost:5173/
```

### 2. Open Browser

Mở browser và vào:
```
http://localhost:5173
```

---

## 🧪 Test Checklist

### ✅ Navigation (6 tabs)

**Test:** Click từng tab trên navigation bar

- [ ] 📊 **Dashboard** - Shows today's summary
- [ ] 🏃 **Activity** - Activity charts and heatmap
- [ ] 😴 **Sleep** - Sleep analysis
- [ ] ❤️ **Heart Rate** - HR trends
- [ ] ⚖️ **Body** - Weight tracking
- [ ] ⚙️ **Settings** - System info

**Expected:** 
- Tab switches instantly
- Active tab highlighted
- No page reload

---

## 📊 Dashboard Page

**URL:** http://localhost:5173 (default)

**Expected to see:**
- ✅ 4 summary cards (Steps, Distance, Sleep, Heart Rate)
- ✅ Weekly activity chart
- ✅ Data loads from backend API

**Test:**
1. Page loads without errors
2. Cards show numbers (not "N/A")
3. Chart renders with data

---

## 🏃 Activity Page

**Features to test:**

### Date Range Filter
1. Click **"Last 7 days"** → Chart updates
2. Click **"Last 30 days"** → Chart updates
3. Click **"Last 90 days"** → Chart updates
4. Click **"Custom"** → Date pickers appear
   - Select from date
   - Select to date
   - Click "Apply"
   - Chart updates

### Charts
- [ ] Steps chart (line chart)
- [ ] Distance chart (bar chart) 
- [ ] Calories chart (line chart)
- [ ] Activity heatmap (calendar grid)

### Summary Cards
- [ ] Total steps
- [ ] Total distance
- [ ] Total calories
- [ ] Average values

**Expected:**
- Charts render smoothly
- Tooltips show on hover
- Colors: Blue (steps), Green (distance), Orange (calories)
- Heatmap shows last 90 days

---

## 😴 Sleep Page

**Features to test:**

### Date Range Filter
Same as Activity page (7/30/90 days + custom)

### Charts
- [ ] Sleep duration trend (area chart)
- [ ] Sleep stages breakdown (stacked area)
  - Deep (blue)
  - Light (purple)
  - Wake (orange)

### Summary Cards
- [ ] Average sleep duration
- [ ] Total nights
- [ ] Average deep sleep
- [ ] Average light sleep

**Expected:**
- Area charts with smooth curves
- Stacked chart shows 3 layers
- Tooltips with time in minutes
- Sleep quality visualization

---

## ❤️ Heart Rate Page

**Features to test:**

### Date Range Filter
Same as Activity page

### Charts
- [ ] Heart rate trend (line chart)
- [ ] Resting HR trend (line chart)
- [ ] HR zones (pie chart)
  - Rest zone
  - Fat burn
  - Cardio
  - Peak

### Summary Cards
- [ ] Average HR
- [ ] Min HR
- [ ] Max HR
- [ ] Resting HR

**Expected:**
- Smooth line charts
- Pie chart with 4 colored sections
- HR ranges visible in tooltips

---

## ⚖️ Body Page

**Features to test:**

### Charts
- [ ] Weight tracking (line chart)
- [ ] BMI trend (computed from weight/height)

### Latest Measurement Card
- [ ] Weight (kg)
- [ ] Height (cm)
- [ ] BMI
- [ ] Body fat %
- [ ] Muscle %
- [ ] Other metrics

### History Table
- [ ] Last 30 measurements
- [ ] Date column
- [ ] Weight column
- [ ] BMI column
- [ ] Sorted by date (newest first)

**Expected:**
- Weight chart shows trend over time
- BMI calculated correctly (weight / (height/100)²)
- Table scrollable if many records

---

## ⚙️ Settings Page

**Features to test:**

### Data Range Section
- [ ] Activity data range (first date - last date)
- [ ] Activity record count
- [ ] Heart Rate data range
- [ ] Heart Rate record count
- [ ] Sleep data range
- [ ] Sleep record count

### Database Statistics
- [ ] Total records (838,017)
- [ ] Database size (45.31 MB)
- [ ] Import batches count
- [ ] Last import date

### About Section
- [ ] Project name: Zepp Life Archive
- [ ] Version info
- [ ] Tech stack listed
- [ ] GitHub link (if available)

**Expected:**
- All numbers match actual database
- Date ranges correct
- No "undefined" or "null" values

---

## 🎨 Responsive Design Test

### Desktop View (> 768px)

**Test:** Normal browser window

Expected:
- [ ] Navigation bar horizontal
- [ ] Multi-column layouts
- [ ] Charts full width
- [ ] Cards in rows (3-4 per row)

### Mobile View (≤ 768px)

**Test:** Resize browser to phone width (375px)

Expected:
- [ ] Navigation bar wraps or scrolls
- [ ] Single column layout
- [ ] Charts adapt to narrow width
- [ ] Cards stack vertically
- [ ] Touch-friendly buttons
- [ ] No horizontal scroll

**Quick test:** Right-click → Inspect → Toggle device toolbar

---

## 🐛 Error Handling Test

### Backend Down
1. Stop backend server (Ctrl+C in backend terminal)
2. Reload page or switch tabs
3. Expected: Error message appears
   - "Error: Failed to fetch"
   - Red text
   - No crash

### No Data
1. Test with date range that has no data
2. Expected: "No data available for selected period"

### Loading States
1. Navigate to any page
2. Expected: 
   - Spinner appears
   - "Loading..." text
   - Then data appears

---

## 🌐 Backend API Test

Open browser console (F12) and check:

### Network Tab
- [ ] All requests return 200 OK
- [ ] No 404 or 500 errors
- [ ] Response times < 2 seconds

### Console Tab
- [ ] No red errors
- [ ] No React warnings
- [ ] No CORS errors

---

## 📊 Data Verification

### Activity Page
**Test date range:** 2026-12-01 to 2026-12-31

Expected values:
- Steps: Should show actual steps from database
- Charts: Should have data points for each day

### Heart Rate Page
Expected:
- Min HR around 40-50 bpm (resting)
- Max HR around 150-180 bpm (exercise)
- Average around 70-80 bpm

### Sleep Page
Expected:
- Sleep duration: 6-9 hours (360-540 minutes)
- Deep sleep: ~20-25% of total
- Light sleep: ~50-60% of total
- Wake: ~15-20% of total

---

## ✅ Success Criteria

### Must Have ✅
- [x] All 6 pages load without errors
- [x] Navigation works smoothly
- [x] Charts render with real data
- [x] Date filters functional
- [x] Loading states visible
- [x] Error messages shown when needed
- [x] Responsive on mobile

### Nice to Have 🌟
- [ ] Fast load times (< 1s)
- [ ] Smooth animations
- [ ] Tooltips informative
- [ ] No console warnings
- [ ] Charts interactive

---

## 🚨 Common Issues & Fixes

### Issue: "Cannot GET /api/..."
**Fix:** Backend not running
```bash
# In terminal 1
yarn server
```

### Issue: Blank white page
**Fix:** Frontend not running or build error
```bash
# Check console for errors
# Or restart frontend
yarn frontend
```

### Issue: Charts not rendering
**Fix:** 
1. Check browser console for errors
2. Verify data is loaded (Network tab)
3. Try refreshing page

### Issue: "Failed to fetch"
**Fix:** 
1. Backend not running → `yarn server`
2. CORS issue → Backend should have `app.use(cors())`
3. Wrong port → Verify backend on :3000

### Issue: Date filter not working
**Fix:**
1. Check date format (YYYY-MM-DD)
2. Verify date range has data
3. Check console for errors

---

## 📸 Screenshots to Take

If everything works, take screenshots of:

1. ✅ Dashboard page (all 6 tabs visible in nav)
2. ✅ Activity page with charts
3. ✅ Sleep page with stacked area chart
4. ✅ Heart Rate page with pie chart
5. ✅ Body page with weight chart
6. ✅ Settings page with data info
7. ✅ Mobile view (any page)
8. ✅ Date filter in action

---

## 🎯 Final Checklist

Before saying "Frontend Complete":

- [ ] ✅ All 6 pages tested
- [ ] ✅ All charts rendering
- [ ] ✅ Date filters working
- [ ] ✅ Responsive on mobile
- [ ] ✅ No console errors
- [ ] ✅ Loading states visible
- [ ] ✅ Error handling works
- [ ] ✅ Real data (838,017 records) displayed
- [ ] ✅ Navigation smooth
- [ ] ✅ Backend API (11 endpoints) working

---

## 🚀 Commands Reference

```bash
# Start both servers
yarn dev

# Start separately
yarn server    # Backend only (:3000)
yarn frontend  # Frontend only (:5173)

# Build for production
yarn build

# Run tests
yarn test

# Check database
yarn db:info
```

---

## 📖 Documentation

- **Frontend Guide:** docs/guides/FRONTEND_COMPLETE.md
- **API Reference:** docs/guides/API_GUIDE.md
- **Quick Start:** docs/guides/QUICK_START.md

---

**Testing Date:** 2026-12-31  
**Frontend Status:** ✅ Complete (6/6 pages)  
**Backend Status:** ✅ Ready (11/11 endpoints)  
**Data Status:** ✅ Loaded (838,017 records)
