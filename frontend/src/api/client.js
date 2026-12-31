const API_BASE = '/api';

async function fetchAPI(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  // Health check
  health: () => fetchAPI('/health'),
  
  // Dashboard
  getDashboardSummary: () => fetchAPI('/dashboard/summary'),
  getWeeklyTrend: () => fetchAPI('/dashboard/weekly'),
  
  // Activity
  getActivityRange: (from, to) => fetchAPI(`/activity/range?from=${from}&to=${to}`),
  getActivityHeatmap: (days = 30) => fetchAPI(`/activity/heatmap?days=${days}`),
  
  // Heart Rate
  getHeartRateRange: (from, to) => fetchAPI(`/heartrate/range?from=${from}&to=${to}`),
  
  // Sleep
  getSleepRange: (from, to) => fetchAPI(`/sleep/range?from=${from}&to=${to}`),
  
  // Stats
  getStatsOverview: () => fetchAPI('/stats/overview'),
  
  // Body
  getBodyHistory: (limit = 30) => fetchAPI(`/body/history?limit=${limit}`),
  
  // Sport
  getSportSessions: (limit = 20) => fetchAPI(`/sport/sessions?limit=${limit}`),
  
  // Meta
  getDateRange: () => fetchAPI('/meta/date-range'),
};
