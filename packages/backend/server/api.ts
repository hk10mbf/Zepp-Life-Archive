import express, { type Request, type Response } from 'express';
import cors from 'cors';
import { getDatabase } from '#database/connection.js';
import { formatResults } from '#database/query-utils.js';
import type {
  ActivityDay,
  ActivityHeatmapResponse,
  ActivityMinuteResponse,
  ActivityRangeResponse,
  BodyHistoryResponse,
  BodyMeasurement,
  DailyHeartRate,
  DashboardSummary,
  DateRangeResponse,
  DateRangesResponse,
  HealthResponse,
  HeartRateRangeResponse,
  SleepDay,
  SleepMinuteResponse,
  SleepRangeResponse,
  SportSession,
  SportSessionsResponse,
  StatsOverview,
  WeeklyTrend
} from '@zepp/core';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Date formats differ per table:
//   activity.date, heartrate_auto.date -> YYYY-MM-DD (ISO, compare directly)
//   sleep.date                        -> DD-MM-YY (lexicographic BETWEEN is not chronological)
//   body.time, sport.startTime        -> 'YYYY-MM-DD HH:mm:ss+0000' (ISO prefix, compares fine)
function convertToDBDateFormat(yyyymmdd: string): string {
  const [year, month, day] = yyyymmdd.split('-');
  return `${day}-${month}-${year.slice(2)}`;
}

// Normalize sleep.date 'DD-MM-YY' -> 'YYYY-MM-DD' for filtering/ordering
const SLEEP_ISO_DATE =
  "('20' || substr(date,7,2) || '-' || substr(date,4,2) || '-' || substr(date,1,2))";

function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  const response: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: 'connected'
  };
  res.json(response);
});

// 1. Dashboard summary - Today's key metrics
app.get('/api/dashboard/summary', async (_req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    const today = new Date().toISOString().split('T')[0];

    // Get today's activity (activity.date is stored as YYYY-MM-DD)
    const activityResult = db.exec(
      `
      SELECT * FROM activity WHERE date = ? LIMIT 1
    `,
      [today]
    );

    // Get today's average heart rate (heartrate_auto.date is YYYY-MM-DD)
    const hrResult = db.exec(
      `
      SELECT
        AVG(heartRate) as avg_hr,
        MIN(heartRate) as min_hr,
        MAX(heartRate) as max_hr,
        COUNT(*) as count
      FROM heartrate_auto
      WHERE date = ?
    `,
      [today]
    );

    // Get last night's sleep (yesterday's date)
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const yesterdayDB = convertToDBDateFormat(yesterday);
    const sleepResult = db.exec(
      `
      SELECT * FROM sleep
      WHERE date = ?
      LIMIT 1
    `,
      [yesterdayDB]
    );

    // Get latest body measurement
    const bodyResult = db.exec(`
      SELECT * FROM body
      ORDER BY time DESC
      LIMIT 1
    `);

    const response: DashboardSummary = {
      date: today,
      activity: (formatResults(activityResult)[0] as ActivityDay | undefined) ?? null,
      heartRate: formatResults(hrResult)[0] ?? null,
      sleep: (formatResults(sleepResult)[0] as SleepDay | undefined) ?? null,
      body: (formatResults(bodyResult)[0] as BodyMeasurement | undefined) ?? null
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 2. Weekly trend - Last 7 days activity
app.get('/api/dashboard/weekly', async (_req: Request, res: Response) => {
  try {
    const db = await getDatabase();

    const result = db.exec(`
      SELECT date, steps, distance, calories
      FROM activity
      ORDER BY date DESC
      LIMIT 7
    `);

    const data = formatResults(result).reverse() as ActivityDay[]; // Oldest first for chart

    const response: WeeklyTrend = {
      data,
      summary: {
        totalSteps: data.reduce((sum, d) => sum + (d.steps ?? 0), 0),
        avgSteps: Math.round(
          data.reduce((sum, d) => sum + (d.steps ?? 0), 0) / (data.length || 1)
        ),
        totalCalories: data.reduce((sum, d) => sum + (d.calories ?? 0), 0)
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching weekly trend:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 3. Activity by date range
app.get('/api/activity/range', async (req: Request, res: Response) => {
  try {
    const from = asString(req.query.from);
    const to = asString(req.query.to);

    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }

    const db = await getDatabase();

    const result = db.exec(
      `
      SELECT date, steps, distance, runDistance, calories
      FROM activity
      WHERE date BETWEEN ? AND ?
      ORDER BY date ASC
    `,
      [from, to]
    );

    const data = formatResults(result) as ActivityDay[];

    const response: ActivityRangeResponse = {
      from,
      to,
      count: data.length,
      data,
      summary: {
        totalSteps: data.reduce((sum, d) => sum + (d.steps ?? 0), 0),
        totalDistance: data.reduce((sum, d) => sum + ((d.distance as number) ?? 0), 0),
        totalCalories: data.reduce((sum, d) => sum + (d.calories ?? 0), 0),
        avgSteps: Math.round(
          data.reduce((sum, d) => sum + (d.steps ?? 0), 0) / (data.length || 1)
        )
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching activity range:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 4. Heart rate analysis by date range
app.get('/api/heartrate/range', async (req: Request, res: Response) => {
  try {
    const from = asString(req.query.from);
    const to = asString(req.query.to);

    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }

    const db = await getDatabase();

    // Daily averages
    const result = db.exec(
      `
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
    `,
      [from, to]
    );

    const data = formatResults(result) as DailyHeartRate[];

    const avg = (vals: (number | undefined)[]) => {
      const nums = vals.filter((v): v is number => v != null);
      return nums.length ? nums.reduce((s, v) => s + v, 0) / nums.length : undefined;
    };

    const maxRow = data.reduce<DailyHeartRate | undefined>(
      (best, d) => (!best || (d.max_hr ?? 0) > (best.max_hr ?? 0) ? d : best),
      undefined
    );
    const minRow = data.reduce<DailyHeartRate | undefined>(
      (best, d) => (!best || (d.min_hr ?? Infinity) < (best.min_hr ?? Infinity) ? d : best),
      undefined
    );

    const response: HeartRateRangeResponse = {
      from,
      to,
      data,
      summary: {
        avgHR: avg(data.map(d => d.avg_hr)),
        avgMinHR: avg(data.map(d => d.min_hr)),
        maxHR: maxRow?.max_hr,
        minHR: minRow?.min_hr,
        maxHRDate: maxRow?.date,
        minHRDate: minRow?.date
      }
    };
    res.json(response);
  } catch (error) {
    console.error('Error fetching heart rate range:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 5. Sleep analysis by date range
app.get('/api/sleep/range', async (req: Request, res: Response) => {
  try {
    const from = asString(req.query.from);
    const to = asString(req.query.to);

    if (!from || !to) {
      return res.status(400).json({ error: 'from and to dates are required' });
    }

    const db = await getDatabase();

    const result = db.exec(
      `
      SELECT
        date,
        deepSleepTime,
        shallowSleepTime,
        REMTime,
        wakeTime,
        start,
        stop,
        (deepSleepTime + shallowSleepTime) as totalSleep,
        ${SLEEP_ISO_DATE} as iso_date
      FROM sleep
      WHERE ${SLEEP_ISO_DATE} BETWEEN ? AND ?
      ORDER BY iso_date ASC
    `,
      [from, to]
    );

    const data = formatResults(result) as SleepDay[];

    const response: SleepRangeResponse = {
      from,
      to,
      data,
      summary: {
        avgDeepSleep: Math.round(
          data.reduce((sum, d) => sum + (d.deepSleepTime ?? 0), 0) / (data.length || 1)
        ),
        avgTotalSleep: Math.round(
          data.reduce((sum, d) => sum + (d.totalSleep ?? 0), 0) / (data.length || 1)
        ),
        nights: data.length
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching sleep range:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 6. Activity heatmap - Last 30 days
app.get('/api/activity/heatmap', async (req: Request, res: Response) => {
  try {
    const days = parseInt(asString(req.query.days) ?? '30', 10) || 30;
    const db = await getDatabase();

    const result = db.exec(
      `
      SELECT date, steps, calories
      FROM activity
      ORDER BY date DESC
      LIMIT ?
    `,
      [days]
    );

    const data = formatResults(result).reverse() as ActivityDay[];

    const response: ActivityHeatmapResponse = { data };
    res.json(response);
  } catch (error) {
    console.error('Error fetching activity heatmap:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 7. Stats overview - All-time records
app.get('/api/stats/overview', async (_req: Request, res: Response) => {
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

    const response: StatsOverview = {
      records: {
        maxSteps: (formatResults(maxStepsResult)[0] as ActivityDay | undefined) ?? null,
        minRestingHR: formatResults(minHRResult)[0] ?? null,
        bestSleep: formatResults(bestSleepResult)[0] ?? null
      },
      counts: formatResults(countsResult)[0] ?? null
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching stats overview:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 8. Body measurements history
app.get('/api/body/history', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(asString(req.query.limit) ?? '30', 10) || 30;
    const db = await getDatabase();

    const result = db.exec(
      `
      SELECT time, weight, height, bmi, fatRate, muscleRate
      FROM body
      ORDER BY time DESC
      LIMIT ?
    `,
      [limit]
    );

    const data = formatResults(result).reverse() as BodyMeasurement[];

    const response: BodyHistoryResponse = { data };
    res.json(response);
  } catch (error) {
    console.error('Error fetching body history:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 9. Sport sessions
app.get('/api/sport/sessions', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(asString(req.query.limit) ?? '20', 10) || 20;
    const db = await getDatabase();

    const result = db.exec(
      `
      SELECT
        type,
        startTime,
        "sportTime(s)"   AS sportTimeSec,
        "maxPace(/meter)" AS maxPacePerM,
        "minPace(/meter)" AS minPacePerM,
        "distance(m)"    AS distanceM,
        "avgPace(/meter)" AS avgPacePerM,
        "calories(kcal)" AS caloriesKcal
      FROM sport
      ORDER BY startTime DESC
      LIMIT ?
    `,
      [limit]
    );

    const data = formatResults(result) as SportSession[];

    const response: SportSessionsResponse = { data };
    res.json(response);
  } catch (error) {
    console.error('Error fetching sport sessions:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 10. Date range info - Get available data range (per dataset)
app.get('/api/meta/date-range', async (_req: Request, res: Response) => {
  try {
    const db = await getDatabase();

    // Flat activity range (backwards compatible)
    const result = db.exec(`
      SELECT
        MIN(date) as first_date,
        MAX(date) as last_date,
        COUNT(*) as total_days
      FROM activity
    `);

    const dateRange =
      (formatResults(result)[0] as unknown as DateRangeResponse | undefined) ?? null;

    // Per-dataset ranges. Column/expression differs per table:
    //   activity.date, heartrate_auto.date -> YYYY-MM-DD
    //   sleep.date                        -> DD-MM-YY (normalize to ISO)
    //   body.time, sport.startTime        -> 'YYYY-MM-DD HH:mm:ss+0000' (date prefix)
    const datasetRange = (sql: string) => {
      const r = db.exec(sql);
      const row = formatResults(r)[0] as
        | { firstDate?: string; lastDate?: string; count?: number }
        | undefined;
      return row ?? {};
    };

    const response: DateRangesResponse = {
      first_date: dateRange?.first_date ?? null,
      last_date: dateRange?.last_date ?? null,
      total_days: dateRange?.total_days ?? null,
      activity: datasetRange(`
        SELECT MIN(date) AS firstDate, MAX(date) AS lastDate, COUNT(*) AS count
        FROM activity`),
      heartRate: datasetRange(`
        SELECT MIN(date) AS firstDate, MAX(date) AS lastDate, COUNT(*) AS count
        FROM heartrate_auto`),
      sleep: datasetRange(`
        SELECT MIN(${SLEEP_ISO_DATE}) AS firstDate, MAX(${SLEEP_ISO_DATE}) AS lastDate, COUNT(*) AS count
        FROM sleep`),
      body: datasetRange(`
        SELECT MIN(substr(time,1,10)) AS firstDate, MAX(substr(time,1,10)) AS lastDate, COUNT(*) AS count
        FROM body`),
      sport: datasetRange(`
        SELECT MIN(substr(startTime,1,10)) AS firstDate, MAX(substr(startTime,1,10)) AS lastDate, COUNT(*) AS count
        FROM sport`)
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching date range:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 11. Activity minute-level steps for a single date (defaults to latest available)
app.get('/api/activity/minute', async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    let date: string | null | undefined = asString(req.query.date);

    if (!date) {
      const r = db.exec('SELECT MAX(date) AS d FROM activity_minute');
      date = (formatResults(r)[0] as { d?: string } | undefined)?.d ?? null;
    }

    const result = db.exec(
      `
      SELECT time, steps
      FROM activity_minute
      WHERE date = ?
      ORDER BY time ASC
    `,
      [date]
    );

    const response: ActivityMinuteResponse = {
      date: date ?? null,
      data: formatResults(result) as ActivityMinuteResponse['data']
    };
    res.json(response);
  } catch (error) {
    console.error('Error fetching activity minute data:', error);
    res.status(500).json({ error: (error as Error).message });
  }
});

// 12. Sleep minute-level stages for a single date (defaults to latest available)
app.get('/api/sleep/minutes', async (req: Request, res: Response) => {
  try {
    const db = await getDatabase();
    let date: string | null | undefined = asString(req.query.date);

    if (!date) {
      const r = db.exec('SELECT MAX(date) AS d FROM sleep_minute');
      date = (formatResults(r)[0] as { d?: string } | undefined)?.d ?? null;
    }

    const result = db.exec(
      `
      SELECT time, stage, hr
      FROM sleep_minute
      WHERE date = ?
      ORDER BY time ASC
    `,
      [date]
    );

    const response: SleepMinuteResponse = {
      date: date ?? null,
      data: formatResults(result) as SleepMinuteResponse['data']
    };
    res.json(response);
  } catch (error) {
    console.error('Error fetching sleep minute data:', error);
    res.status(500).json({ error: (error as Error).message });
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
  console.log(`   GET /api/activity/minute?date=YYYY-MM-DD`);
  console.log(`   GET /api/sleep/minutes?date=YYYY-MM-DD`);
  console.log(`   GET /api/meta/date-range`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});

export default app;
