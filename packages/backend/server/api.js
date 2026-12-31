const express = require('express');
const cors = require('cors');
const { getDatabase } = require('../database/connection');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to format query results
function formatResults(result) {
  if (!result[0] || !result[0].values || result[0].values.length === 0) {
    return [];
  }
  
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
}

// Helper function to convert API date format (YYYY-MM-DD) to DB format (DD-MM-YY)
function convertToDBDateFormat(yyyymmdd) {
  const [year, month, day] = yyyymmdd.split('-');
  return `${day}-${month}-${year.slice(2)}`;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: 'connected'
  });
});

// 1. Dashboard summary - Today's key metrics
app.get('/api/dashboard/summary', async (req, res) => {
  try {
    const db = await getDatabase();
    const today = new Date().toISOString().split('T')[0];
    const todayDB = convertToDBDateFormat(today);
    
    // Get today's activity
    const activityResult = db.exec(`
      SELECT * FROM activity WHERE date = ? LIMIT 1
    `, [todayDB]);
    
    // Get today's average heart rate
    const hrResult = db.exec(`
      SELECT 
        AVG(heartRate) as avg_hr,
        MIN(heartRate) as min_hr,
        MAX(heartRate) as max_hr,
        COUNT(*) as count
      FROM heartrate_auto
      WHERE date = ?
    `, [todayDB]);
    
    // Get last night's sleep (yesterday's date)
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const yesterdayDB = convertToDBDateFormat(yesterday);
    const sleepResult = db.exec(`
      SELECT * FROM sleep 
      WHERE date = ?
      LIMIT 1
    `, [yesterdayDB]);
    
    // Get latest body measurement
    const bodyResult = db.exec(`
      SELECT * FROM body 
      ORDER BY time DESC 
      LIMIT 1
    `);
    
    const activity = formatResults(activityResult)[0] || null;
    const heartRate = formatResults(hrResult)[0] || null;
    const sleep = formatResults(sleepResult)[0] || null;
    const body = formatResults(bodyResult)[0] || null;
    
    res.json({
      date: today,
      activity,
      heartRate,
      sleep,
      body
    });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Weekly trend - Last 7 days activity
app.get('/api/dashboard/weekly', async (req, res) => {
  try {
    const db = await getDatabase();
    
    const result = db.exec(`
      SELECT date, steps, distance, calories 
      FROM activity 
      ORDER BY date DESC 
      LIMIT 7
    `);
    
    const data = formatResults(result).reverse(); // Oldest first for chart
    
    res.json({
      data,
      summary: {
        totalSteps: data.reduce((sum, d) => sum + (d.steps || 0), 0),
        avgSteps: Math.round(data.reduce((sum, d) => sum + (d.steps || 0), 0) / data.length),
        totalCalories: data.reduce((sum, d) => sum + (d.calories || 0), 0)
      }
    });
  } catch (error) {
    console.error('Error fetching weekly trend:', error);
    res.status(500).json({ error: error.message });
  }
});

// 3. Activity by date range
app.get('/api/activity/range', async (req, res) => {
  try {
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }
    
    const db = await getDatabase();
    const fromDB = convertToDBDateFormat(from);
    const toDB = convertToDBDateFormat(to);
    
    const result = db.exec(`
      SELECT date, steps, distance, runDistance, calories 
      FROM activity 
      WHERE date BETWEEN ? AND ?
      ORDER BY date ASC
    `, [fromDB, toDB]);
    
    const data = formatResults(result);
    
    res.json({
      from,
      to,
      count: data.length,
      data,
      summary: {
        totalSteps: data.reduce((sum, d) => sum + (d.steps || 0), 0),
        totalDistance: data.reduce((sum, d) => sum + (d.distance || 0), 0),
        totalCalories: data.reduce((sum, d) => sum + (d.calories || 0), 0),
        avgSteps: Math.round(data.reduce((sum, d) => sum + (d.steps || 0), 0) / (data.length || 1))
      }
    });
  } catch (error) {
    console.error('Error fetching activity range:', error);
    res.status(500).json({ error: error.message });
  }
});

// 4. Heart rate analysis by date range
app.get('/api/heartrate/range', async (req, res) => {
  try {
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }
    
    const db = await getDatabase();
    const fromDB = convertToDBDateFormat(from);
    const toDB = convertToDBDateFormat(to);
    
    // Daily averages
    const result = db.exec(`
      SELECT 
        date,
        AVG(heartRate) as avg_hr,
        MIN(heartRate) as min_hr,
        MAX(heartRate) as max_hr,
        COUNT(*) as readings
      FROM heartrate_auto
      WHERE date BETWEEN ? AND ?
      GROUP BY date
      ORDER BY date ASC
    `, [fromDB, toDB]);
    
    const data = formatResults(result);
    
    res.json({
      from,
      to,
      data
    });
  } catch (error) {
    console.error('Error fetching heart rate range:', error);
    res.status(500).json({ error: error.message });
  }
});

// 5. Sleep analysis by date range
app.get('/api/sleep/range', async (req, res) => {
  try {
    const { from, to } = req.query;
    
    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }
    
    const db = await getDatabase();
    const fromDB = convertToDBDateFormat(from);
    const toDB = convertToDBDateFormat(to);
    
    const result = db.exec(`
      SELECT 
        date,
        deepSleepTime,
        shallowSleepTime,
        REMTime,
        wakeTime,
        start,
        stop,
        (deepSleepTime + shallowSleepTime) as totalSleep
      FROM sleep
      WHERE date BETWEEN ? AND ?
      ORDER BY date ASC
    `, [fromDB, toDB]);
    
    const data = formatResults(result);
    
    res.json({
      from,
      to,
      data,
      summary: {
        avgDeepSleep: Math.round(data.reduce((sum, d) => sum + (d.deepSleepTime || 0), 0) / (data.length || 1)),
        avgTotalSleep: Math.round(data.reduce((sum, d) => sum + (d.totalSleep || 0), 0) / (data.length || 1)),
        nights: data.length
      }
    });
  } catch (error) {
    console.error('Error fetching sleep range:', error);
    res.status(500).json({ error: error.message });
  }
});

// 6. Activity heatmap - Last 30 days
app.get('/api/activity/heatmap', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const db = await getDatabase();
    
    const result = db.exec(`
      SELECT date, steps, calories
      FROM activity
      ORDER BY date DESC
      LIMIT ?
    `, [days]);
    
    const data = formatResults(result).reverse();
    
    res.json({ data });
  } catch (error) {
    console.error('Error fetching activity heatmap:', error);
    res.status(500).json({ error: error.message });
  }
});

// 7. Stats overview - All-time records
app.get('/api/stats/overview', async (req, res) => {
  try {
    const db = await getDatabase();
    
    // Max steps day
    const maxStepsResult = db.exec(`
      SELECT date, steps FROM activity ORDER BY steps DESC LIMIT 1
    `);
    
    // Min resting HR
    const minHRResult = db.exec(`
      SELECT date, MIN(heartRate) as min_hr
      FROM heartrate_auto
      GROUP BY date
      ORDER BY min_hr ASC
      LIMIT 1
    `);
    
    // Best sleep
    const bestSleepResult = db.exec(`
      SELECT date, (deepSleepTime + shallowSleepTime) as total
      FROM sleep
      ORDER BY total DESC
      LIMIT 1
    `);
    
    // Total records count
    const countsResult = db.exec(`
      SELECT
        (SELECT COUNT(*) FROM activity) as activity_days,
        (SELECT COUNT(*) FROM heartrate_auto) as hr_readings,
        (SELECT COUNT(*) FROM sleep) as sleep_nights,
        (SELECT COUNT(*) FROM sport) as sport_sessions
    `);
    
    res.json({
      records: {
        maxSteps: formatResults(maxStepsResult)[0] || null,
        minRestingHR: formatResults(minHRResult)[0] || null,
        bestSleep: formatResults(bestSleepResult)[0] || null
      },
      counts: formatResults(countsResult)[0] || null
    });
  } catch (error) {
    console.error('Error fetching stats overview:', error);
    res.status(500).json({ error: error.message });
  }
});

// 8. Body measurements history
app.get('/api/body/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 30;
    const db = await getDatabase();
    
    const result = db.exec(`
      SELECT time, weight, height, bmi, fatRate, muscleRate
      FROM body
      ORDER BY time DESC
      LIMIT ?
    `, [limit]);
    
    const data = formatResults(result).reverse();
    
    res.json({ data });
  } catch (error) {
    console.error('Error fetching body history:', error);
    res.status(500).json({ error: error.message });
  }
});

// 9. Sport sessions
app.get('/api/sport/sessions', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const db = await getDatabase();
    
    const result = db.exec(`
      SELECT *
      FROM sport
      ORDER BY startTime DESC
      LIMIT ?
    `, [limit]);
    
    const data = formatResults(result);
    
    res.json({ data });
  } catch (error) {
    console.error('Error fetching sport sessions:', error);
    res.status(500).json({ error: error.message });
  }
});

// 10. Date range info - Get available data range
app.get('/api/meta/date-range', async (req, res) => {
  try {
    const db = await getDatabase();
    
    const result = db.exec(`
      SELECT
        MIN(date) as first_date,
        MAX(date) as last_date,
        COUNT(*) as total_days
      FROM activity
    `);
    
    const dateRange = formatResults(result)[0] || null;
    
    res.json(dateRange);
  } catch (error) {
    console.error('Error fetching date range:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Zepp Life API Server`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📡 Running on: http://localhost:${PORT}`);
  console.log(`📊 API endpoints:`);
  console.log(`   GET /api/health`);
  console.log(`   GET /api/dashboard/summary`);
  console.log(`   GET /api/dashboard/weekly`);
  console.log(`   GET /api/activity/range?from=YYYY-MM-DD&to=YYYY-MM-DD`);
  console.log(`   GET /api/heartrate/range?from=YYYY-MM-DD&to=YYYY-MM-DD`);
  console.log(`   GET /api/sleep/range?from=YYYY-MM-DD&to=YYYY-MM-DD`);
  console.log(`   GET /api/activity/heatmap?days=30`);
  console.log(`   GET /api/stats/overview`);
  console.log(`   GET /api/body/history?limit=30`);
  console.log(`   GET /api/sport/sessions?limit=20`);
  console.log(`   GET /api/meta/date-range`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

module.exports = app;
