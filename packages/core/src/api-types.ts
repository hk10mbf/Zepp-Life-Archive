/**
 * API response types shared between backend (Express) and frontend.
 * Values are JSON-serializable.
 */

export type JsonValue = string | number | boolean | null;
export type JsonRecord = Record<string, JsonValue | undefined>;

export interface HealthResponse {
  status: string;
  timestamp: string;
  database: string;
}

export interface ActivityDay extends JsonRecord {
  date?: string;
  steps?: number;
  distance?: number;
  runDistance?: number;
  calories?: number;
}

export interface HeartRateStats extends JsonRecord {
  avg_hr?: number;
  min_hr?: number;
  max_hr?: number;
  count?: number;
}

export interface DailyHeartRate extends JsonRecord {
  date?: string;
  avg_hr?: number;
  min_hr?: number;
  max_hr?: number;
  readings?: number;
}

export interface SleepDay extends JsonRecord {
  date?: string;
  deepSleepTime?: number;
  shallowSleepTime?: number;
  REMTime?: number;
  wakeTime?: number;
  start?: string;
  stop?: string;
  totalSleep?: number;
}

export interface BodyMeasurement extends JsonRecord {
  time?: string | null;
  /** API returns `time`; some UI code references `date` — kept optional for compatibility */
  date?: string | null;
  weight?: number | null;
  height?: number | null;
  bmi?: number | null;
  fatRate?: number | null;
  muscleRate?: number | null;
  bodyWaterRate?: number | null;
  boneMass?: number | null;
  metabolism?: number | null;
  visceralFat?: number | null;
}

export interface SportSession extends JsonRecord {
  type?: number | null;
  startTime?: string | null;
  sportTimeSec?: number | null;
  maxPacePerM?: number | null;
  minPacePerM?: number | null;
  distanceM?: number | null;
  avgPacePerM?: number | null;
  caloriesKcal?: number | null;
}

export interface ActivityMinutePoint {
  time?: string;
  steps?: number;
}

export interface ActivityMinuteResponse {
  /** Date the minute data belongs to (defaults to latest available) */
  date: string | null;
  data: ActivityMinutePoint[];
}

export interface SleepMinutePoint {
  time?: string;
  stage?: string;
  hr?: number | null;
}

export interface SleepMinuteResponse {
  /** Date the minute data belongs to (defaults to latest available) */
  date: string | null;
  data: SleepMinutePoint[];
}

export interface DashboardSummary {
  date: string;
  activity: ActivityDay | null;
  heartRate: HeartRateStats | null;
  sleep: SleepDay | null;
  body: BodyMeasurement | null;
}

export interface WeeklyTrend {
  data: ActivityDay[];
  summary: {
    totalSteps: number;
    avgSteps: number;
    totalCalories: number;
  };
}

export interface ActivityRangeSummary {
  totalSteps?: number;
  totalDistance?: number;
  totalCalories?: number;
  avgSteps?: number;
  /** Optional fields the UI may reference */
  avgDistance?: number;
  avgCalories?: number;
  activeDays?: number;
}

export interface ActivityRangeResponse {
  from: string;
  to: string;
  count: number;
  data: ActivityDay[];
  summary: ActivityRangeSummary;
}

export interface HeartRateRangeSummary {
  avgHR?: number;
  avgMinHR?: number;
  maxHR?: number;
  minHR?: number;
  maxHRDate?: string;
  minHRDate?: string;
}

export interface HeartRateRangeResponse {
  from: string;
  to: string;
  data: DailyHeartRate[];
  /** Optional summary the UI may reference */
  summary?: HeartRateRangeSummary;
}

export interface SleepRangeSummary {
  avgDeepSleep?: number;
  avgTotalSleep?: number;
  nights?: number;
  /** Optional fields the UI may reference */
  avgShallowSleep?: number;
  avgWakeTime?: number;
  avgStartTime?: string;
  avgStopTime?: string;
  totalNights?: number;
}

export interface SleepRangeResponse {
  from: string;
  to: string;
  data: SleepDay[];
  summary: SleepRangeSummary;
}

export interface ActivityHeatmapResponse {
  data: ActivityDay[];
}

export interface StatsOverview {
  totalRecords?: number;
  records: {
    maxSteps: ActivityDay | null;
    minRestingHR: { date?: string; min_hr?: number } | null;
    bestSleep: { date?: string; total?: number } | null;
  } | null;
  counts: {
    activity_days?: number;
    hr_readings?: number;
    sleep_nights?: number;
    sport_sessions?: number;
    /** Optional aliases the UI may reference */
    activity?: number;
    sleep?: number;
    body?: number;
  } | null;
}

export interface BodyHistoryResponse {
  data: BodyMeasurement[];
  /** Reserved for future use */
  summary?: Record<string, JsonValue | undefined>;
}

export interface SportSessionsResponse {
  data: SportSession[];
}

export interface DateRangeResponse {
  first_date: string | null;
  last_date: string | null;
  total_days: number | null;
}

/** Per-dataset date range entry (camelCase, as the Settings UI expects) */
export interface DatasetDateRange {
  firstDate?: string;
  lastDate?: string;
  count?: number;
}

/**
 * /api/meta/date-range response.
 * Flat fields describe the activity table (backwards compatible);
 * per-dataset keys carry each table's own range for UI defaults.
 */
export interface DateRangesResponse extends DateRangeResponse {
  activity?: DatasetDateRange;
  heartRate?: DatasetDateRange;
  sleep?: DatasetDateRange;
  body?: DatasetDateRange;
  sport?: DatasetDateRange;
}
