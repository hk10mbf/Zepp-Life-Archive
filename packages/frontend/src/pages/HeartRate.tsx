import React, { useState, useCallback, useEffect } from 'react';
import { api } from '@/api/client';
import SummaryCard from '@/components/cards/SummaryCard';
import HeartRateChart from '@/components/charts/HeartRateChart';
import DateRangePicker from '@/components/filters/DateRangePicker';
import { formatZeppDate } from '@/utils/dates';
import { useDatasetDateRange } from '@/hooks/useDatasetDateRange';
import type { HeartRateRangeResponse } from '@zepp/core';
import './HeartRate.css';

interface DateRange {
  from: string;
  to: string;
}

export default function HeartRate() {
  // Default: last 90 days ending at the dataset's actual last date in DB
  // (heart rate recordings may end years before today)
  const defaultRange = useDatasetDateRange('heartRate', 90);
  const [customRange, setCustomRange] = useState<DateRange | null>(null);
  const dateRange = customRange ?? defaultRange;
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
    if (dateRange) loadData(dateRange.from, dateRange.to);
  }, [dateRange, loadData]);

  const handleRangeChange = (from: string, to: string) => {
    setCustomRange({ from, to });
  };

  const hrRecords = data?.data || [];
  const summary = data?.summary ?? {};

  return (
    <div className="heartrate-page">
      <div className="page-header">
        <h1>❤️ Heart Rate</h1>
        <p className="page-description">Monitor your heart rate trends and zones</p>
      </div>

      <DateRangePicker
        onRangeChange={handleRangeChange}
        initialPreset={90}
        anchorDate={defaultRange?.to}
      />

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading heart rate data...</p>
        </div>
      ) : error ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>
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
              subtitle={`On ${formatZeppDate(summary.maxHRDate) || 'N/A'}`}
              color="orange"
            />
            <SummaryCard
              icon="📉"
              title="Lowest HR"
              value={summary.minHR ? Math.round(summary.minHR) : null}
              unit="bpm"
              subtitle={`On ${formatZeppDate(summary.minHRDate) || 'N/A'}`}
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
