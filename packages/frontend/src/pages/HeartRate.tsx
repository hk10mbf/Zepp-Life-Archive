import React, { useState, useCallback, useEffect } from 'react';
import { api } from '@/api/client';
import SummaryCard from '@/components/cards/SummaryCard';
import HeartRateChart from '@/components/charts/HeartRateChart';
import DateRangePicker from '@/components/filters/DateRangePicker';
import type { HeartRateRangeResponse } from '@zepp/core';
import './HeartRate.css';

interface DateRange {
  from: string;
  to: string;
}

export default function HeartRate() {
  // Default to last 90 days of actual data in DB (2021-01-01 to 2026-12-31)
  // Using hardcoded range to avoid "No data" issue when today's date is outside data range
  const [dateRange, setDateRange] = useState<DateRange>({
    from: '2026-10-03',  // Last 90 days before 2026-12-31
    to: '2026-12-31'     // Last date in database
  });
  const [data, setData] = useState<HeartRateRangeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (from: string, to: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await api.getHeartRateRange(from, to);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(dateRange.from, dateRange.to);
  }, [dateRange, loadData]);

  const handleRangeChange = (from: string, to: string) => {
    setDateRange({ from, to });
  };

  const hrRecords = data?.data || [];
  const summary = data?.summary ?? {};

  return (
    <div className="heartrate-page">
      <div className="page-header">
        <h1>❤️ Heart Rate</h1>
        <p className="page-description">Monitor your heart rate trends and zones</p>
      </div>

      <DateRangePicker onRangeChange={handleRangeChange} initialPreset={90} />

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading heart rate data...</p>
        </div>
      ) : error ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>
          Error: {error}
        </div>
      ) : (
        <>
      {/* Summary Cards */}
      <div className="summary-cards">
        <SummaryCard
          icon="❤️"
          title="Average HR"
          value={summary.avgHR ? Math.round(summary.avgHR) : null}
          unit="bpm"
          subtitle={`Across ${hrRecords.length} days`}
          color="red"
        />
        <SummaryCard
          icon="🫀"
          title="Resting HR"
          value={summary.avgMinHR ? Math.round(summary.avgMinHR) : null}
          unit="bpm"
          subtitle="Average minimum"
          color="pink"
        />
        <SummaryCard
          icon="📈"
          title="Peak HR"
          value={summary.maxHR ? Math.round(summary.maxHR) : null}
          unit="bpm"
          subtitle={`On ${summary.maxHRDate || 'N/A'}`}
          color="orange"
        />
        <SummaryCard
          icon="📉"
          title="Lowest HR"
          value={summary.minHR ? Math.round(summary.minHR) : null}
          unit="bpm"
          subtitle={`On ${summary.minHRDate || 'N/A'}`}
          color="blue"
        />
      </div>

      {/* HR Trend Chart */}
      <div className="heartrate-section">
        <h2>📊 Heart Rate Trend</h2>
        <HeartRateChart data={hrRecords} chartType="trend" />
      </div>

      {/* HR Zones Chart */}
      <div className="heartrate-section">
        <h2>🎯 Heart Rate Zones Distribution</h2>
        <HeartRateChart data={hrRecords} chartType="zones" />
        <div className="zones-info">
          <p className="info-text">Distribution based on average daily heart rate</p>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
