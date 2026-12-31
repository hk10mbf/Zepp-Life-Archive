import type {
  ActivityHeatmapResponse,
  ActivityRangeResponse,
  BodyHistoryResponse,
  DashboardSummary,
  DateRangesResponse,
  HealthResponse,
  HeartRateRangeResponse,
  SleepRangeResponse,
  SportSessionsResponse,
  StatsOverview,
  WeeklyTrend
} from '@zepp/core';

const API_BASE = '/api';

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  // Health check
  health: () => fetchAPI<HealthResponse>('/health'),

  // Dashboard
  getDashboardSummary: () => fetchAPI<DashboardSummary>('/dashboard/summary'),
  getWeeklyTrend: () => fetchAPI<WeeklyTrend>('/dashboard/weekly'),

  // Activity
  getActivityRange: (from: string, to: string) =>
    fetchAPI<ActivityRangeResponse>(`/activity/range?from=${from}&to=${to}`),
  getActivityHeatmap: (days = 30) =>
    fetchAPI<ActivityHeatmapResponse>(`/activity/heatmap?days=${days}`),

  // Heart Rate
  getHeartRateRange: (from: string, to: string) =>
    fetchAPI<HeartRateRangeResponse>(`/heartrate/range?from=${from}&to=${to}`),

  // Sleep
  getSleepRange: (from: string, to: string) =>
    fetchAPI<SleepRangeResponse>(`/sleep/range?from=${from}&to=${to}`),

  // Stats
  getStatsOverview: () => fetchAPI<StatsOverview>('/stats/overview'),

  // Body
  getBodyHistory: (limit = 30) =>
    fetchAPI<BodyHistoryResponse>(`/body/history?limit=${limit}`),

  // Sport
  getSportSessions: (limit = 20) =>
    fetchAPI<SportSessionsResponse>(`/sport/sessions?limit=${limit}`),

  // Meta
  getDateRange: () => fetchAPI<DateRangesResponse>('/meta/date-range')
};
