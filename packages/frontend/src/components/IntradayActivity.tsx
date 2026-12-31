import React, { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '@/api/client';
import type { ActivityMinuteResponse } from '@zepp/core';
import './IntradayActivity.css';

/**
 * Per-minute step data for a single day, aggregated into hourly buckets.
 * Minute-level data only exists for a subset of dates (2021-01 → 2022-05);
 * defaults to the latest available date.
 */
export default function IntradayActivity() {
  const [data, setData] = useState<ActivityMinuteResponse | null>(null);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (d?: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await api.getActivityMinute(d || undefined);
      setData(result);
      setDate(result.date ?? '');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const hourly = Array.from({ length: 24 }, (_, h) => ({ hour: `${h}h`, steps: 0 }));
  let totalSteps = 0;
  data?.data.forEach((p) => {
    const h = parseInt(p.time?.slice(0, 2) ?? '0', 10);
    if (h >= 0 && h < 24) {
      hourly[h].steps += p.steps ?? 0;
      totalSteps += p.steps ?? 0;
    }
  });

  return (
    <div className="intraday-activity">
      <div className="intraday-header">
        <h2>⚡ Intraday Steps</h2>
        <div className="intraday-controls">
          <input
            type="date"
            value={date}
            onChange={(e) => load(e.target.value || undefined)}
            title="Pick a date with minute-level data"
          />
          {data?.date && <span className="intraday-date">{data.date}</span>}
        </div>
      </div>

      {loading ? (
        <div className="intraday-loading">Loading minute data...</div>
      ) : error ? (
        <div className="intraday-loading">Error: {error}</div>
      ) : !data?.data?.length ? (
        <div className="intraday-loading">No minute-level data for this date</div>
      ) : (
        <>
          <p className="intraday-total">
            Total: <strong>{totalSteps.toLocaleString()}</strong> steps
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={hourly} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hour" stroke="#64748b" style={{ fontSize: '11px' }} />
              <YAxis stroke="#3b82f6" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value) => [(value as number).toLocaleString() + ' steps', 'Steps']}
              />
              <Bar dataKey="steps" fill="#3b82f6" name="Steps" />
            </BarChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}
