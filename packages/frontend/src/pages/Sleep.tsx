import React, { useState, useCallback, useEffect } from 'react';
import { api } from '@/api/client';
import SummaryCard from '@/components/cards/SummaryCard';
import SleepChart from '@/components/charts/SleepChart';
import DateRangePicker from '@/components/filters/DateRangePicker';
import type { SleepRangeResponse } from '@zepp/core';
import './Sleep.css';

interface DateRange {
  from: string;
  to: string;
}

export default function Sleep() {
  // Default to last 90 days of actual data in DB (2021-01-01 to 2026-12-31)
  // Using hardcoded range to avoid "No data" issue when today's date is outside data range
  const [dateRange, setDateRange] = useState<DateRange>({
    from: '2026-10-03',  // Last 90 days before 2026-12-31
    to: '2026-12-31'     // Last date in database
  });
  const [data, setData] = useState<SleepRangeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (from: string, to: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await api.getSleepRange(from, to);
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

  const sleepRecords = data?.data || [];
  const summary = data?.summary ?? {};

  return (
    <div className="sleep-page">
      <div className="page-header">
        <h1>😴 Sleep</h1>
        <p className="page-description">Track your sleep duration, quality, and patterns</p>
      </div>

      <DateRangePicker onRangeChange={handleRangeChange} initialPreset={90} />

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading sleep data...</p>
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
          icon="🌙"
          title="Average Sleep"
          value={summary.avgTotalSleep ? (summary.avgTotalSleep / 60).toFixed(1) : null}
          unit="hours"
          subtitle={`Total: ${summary.totalNights ?? 0} nights`}
          color="purple"
        />
        <SummaryCard
          icon="💤"
          title="Average Deep Sleep"
          value={summary.avgDeepSleep ? (summary.avgDeepSleep / 60).toFixed(1) : null}
          unit="hours"
          subtitle={`${summary.avgDeepSleep && summary.avgTotalSleep ?
            ((summary.avgDeepSleep / summary.avgTotalSleep) * 100).toFixed(0) : 0}% of total`}
          color="indigo"
        />
        <SummaryCard
          icon="🌊"
          title="Average Light Sleep"
          value={summary.avgShallowSleep ? (summary.avgShallowSleep / 60).toFixed(1) : null}
          unit="hours"
          subtitle={`${summary.avgShallowSleep && summary.avgTotalSleep ?
            ((summary.avgShallowSleep / summary.avgTotalSleep) * 100).toFixed(0) : 0}% of total`}
          color="blue"
        />
        <SummaryCard
          icon="⏰"
          title="Average Wake Time"
          value={summary.avgWakeTime ? (summary.avgWakeTime / 60).toFixed(1) : null}
          unit="hours"
          subtitle={`Interruptions tracked`}
          color="gray"
        />
      </div>

      {/* Sleep Duration Chart */}
      <div className="sleep-section">
        <h2>📊 Sleep Duration Trend</h2>
        <SleepChart data={sleepRecords} chartType="duration" />
      </div>

      {/* Sleep Breakdown Chart */}
      <div className="sleep-section">
        <h2>📈 Sleep Stage Breakdown</h2>
        <SleepChart data={sleepRecords} chartType="breakdown" />
      </div>

      {/* Sleep Schedule */}
      <div className="sleep-section">
        <h2>🕐 Sleep Schedule</h2>
        <div className="sleep-schedule">
          {sleepRecords.length > 0 ? (
            <div className="schedule-info">
              <p className="info-text">
                Average bedtime: <strong>{summary.avgStartTime || 'N/A'}</strong>
              </p>
              <p className="info-text">
                Average wake time: <strong>{summary.avgStopTime || 'N/A'}</strong>
              </p>
            </div>
          ) : (
            <p style={{ color: '#64748b', textAlign: 'center' }}>No schedule data available</p>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
