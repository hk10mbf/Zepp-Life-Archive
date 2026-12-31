import React, { useState, useCallback, useEffect } from 'react';
import { api } from '@/api/client';
import SummaryCard from '@/components/cards/SummaryCard';
import ActivityChart from '@/components/charts/ActivityChart';
import HeatmapCalendar from '@/components/charts/HeatmapCalendar';
import IntradayActivity from '@/components/IntradayActivity';
import DateRangePicker from '@/components/filters/DateRangePicker';
import { useDatasetDateRange } from '@/hooks/useDatasetDateRange';
import type { ActivityRangeResponse, ActivityHeatmapResponse } from '@zepp/core';
import './Activity.css';

interface DateRange {
  from: string;
  to: string;
}

export default function Activity() {
  // Default: last 90 days ending at the dataset's actual last date in DB
  const defaultRange = useDatasetDateRange('activity', 90);
  const [customRange, setCustomRange] = useState<DateRange | null>(null);
  const dateRange = customRange ?? defaultRange;
  const [data, setData] = useState<ActivityRangeResponse | null>(null);
  const [heatmapData, setHeatmapData] = useState<ActivityHeatmapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (from: string, to: string) => {
    try {
      setLoading(true);
      setError(null);
      const [rangeData, heatmap] = await Promise.all([
        api.getActivityRange(from, to),
        api.getActivityHeatmap(90),
      ]);
      setData(rangeData);
      setHeatmapData(heatmap);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (dateRange) loadData(dateRange.from, dateRange.to);
  }, [dateRange, loadData]);

  const handleRangeChange = (from: string, to: string) => {
    setCustomRange({ from, to });
  };

  const activities = data?.data || [];
  const summary = data?.summary ?? {};

  return (
    <div className="activity-page">
      <div className="page-header">
        <h1>🏃 Activity</h1>
        <p className="page-description">Track your daily steps, distance, and calories burned</p>
      </div>

      <DateRangePicker
        onRangeChange={handleRangeChange}
        initialPreset={90}
        anchorDate={defaultRange?.to}
      />

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading activity data...</p>
        </div>
      ) : error ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="summary-cards">
            <SummaryCard
              icon="👟"
              title="Average Steps"
              value={summary.avgSteps ? Math.round(summary.avgSteps) : null}
              subtitle={`Total: ${(summary.totalSteps ?? 0).toLocaleString()}`}
              color="blue"
            />
            <SummaryCard
              icon="📏"
              title="Total Distance"
              value={summary.totalDistance ? (summary.totalDistance / 1000).toFixed(1) : null}
              unit="km"
              subtitle={`Avg: ${summary.avgDistance ? (summary.avgDistance / 1000).toFixed(2) : 0} km/day`}
              color="green"
            />
            <SummaryCard
              icon="🔥"
              title="Total Calories"
              value={summary.totalCalories ? Math.round(summary.totalCalories) : null}
              unit="kcal"
              subtitle={`Avg: ${summary.avgCalories ? Math.round(summary.avgCalories) : 0} kcal/day`}
              color="orange"
            />
            <SummaryCard
              icon="📅"
              title="Active Days"
              value={summary.activeDays ?? 0}
              subtitle={`Out of ${activities.length} days`}
              color="purple"
            />
          </div>

          {/* Steps Chart */}
          <div className="activity-section">
            <h2>📊 Daily Steps</h2>
            <ActivityChart data={activities} metric="steps" />
          </div>

          {/* Distance Chart */}
          <div className="activity-section">
            <h2>📏 Distance Traveled</h2>
            <ActivityChart data={activities} metric="distance" />
          </div>

          {/* Calories Chart */}
          <div className="activity-section">
            <h2>🔥 Calories Burned</h2>
            <ActivityChart data={activities} metric="calories" />
          </div>

          {/* Activity Heatmap */}
          <div className="activity-section">
            <h2>🗓️ Activity Heatmap (Last 90 Days)</h2>
            <HeatmapCalendar data={heatmapData?.data || []} />
          </div>

          {/* Minute-level intraday steps */}
          <IntradayActivity />
        </>
      )}
    </div>
  );
}
