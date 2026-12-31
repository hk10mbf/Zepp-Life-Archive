import React, { useState, useEffect, useCallback } from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { api } from '@/api/client';
import type { SleepMinuteResponse } from '@zepp/core';
import './SleepHypnogram.css';

const STAGE_VALUE: Record<string, number> = {
  DEEP: 3,
  LIGHT: 2,
  WAKE: 1,
};

const STAGE_NAMES = ['', 'WAKE', 'LIGHT', 'DEEP'];

/**
 * Per-minute sleep stage hypnogram for a single night.
 * Minute-level data only exists for a subset of nights (2021-01 → 2022-05);
 * defaults to the latest available date.
 */
export default function SleepHypnogram() {
  const [data, setData] = useState<SleepMinuteResponse | null>(null);
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (d?: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await api.getSleepMinutes(d || undefined);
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

  const chartData = (data?.data ?? []).map((p, i) => ({
    idx: i,
    time: p.time ?? '',
    stageValue: STAGE_VALUE[p.stage ?? ''] ?? 0,
    stage: p.stage ?? '',
    hr: p.hr ?? null,
  }));

  return (
    <div className="sleep-hypnogram">
      <div className="hypnogram-header">
        <h2>🌙 Sleep Stages (Hypnogram)</h2>
        <div className="hypnogram-controls">
          <input
            type="date"
            value={date}
            onChange={(e) => load(e.target.value || undefined)}
            title="Pick a night with minute-level data"
          />
          {data?.date && <span className="hypnogram-date">{data.date}</span>}
        </div>
      </div>

      {loading ? (
        <div className="hypnogram-loading">Loading sleep stages...</div>
      ) : error ? (
        <div className="hypnogram-loading">Error: {error}</div>
      ) : !chartData.length ? (
        <div className="hypnogram-loading">No minute-level data for this date</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="idx"
              stroke="#64748b"
              style={{ fontSize: '11px' }}
              tickFormatter={(i) => {
                const t = chartData[Number(i)]?.time;
                return t ? t.slice(0, 2) + ':' + t.slice(3, 5) : '';
              }}
              ticks={chartData.filter((_, i) => i % 30 === 0).map((d) => d.idx)}
            />
            <YAxis
              yAxisId="stage"
              domain={[0, 3.5]}
              ticks={[1, 2, 3]}
              tickFormatter={(v) => STAGE_NAMES[Number(v)] ?? ''}
              stroke="#8b5cf6"
              style={{ fontSize: '11px' }}
              width={55}
            />
            <YAxis
              yAxisId="hr"
              orientation="right"
              stroke="#ef4444"
              style={{ fontSize: '11px' }}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelFormatter={(_, payload) => {
                const p = payload?.[0]?.payload as { time?: string } | undefined;
                return p?.time ?? '';
              }}
              formatter={(value, name) =>
                name === 'stage'
                  ? [STAGE_NAMES[Number(value)] ?? '', 'Stage']
                  : [(value as number) + ' bpm', 'Heart Rate']
              }
            />
            <Legend />
            <Area
              yAxisId="stage"
              type="stepAfter"
              dataKey="stageValue"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.3}
              name="stage"
              isAnimationActive={false}
            />
            <Line
              yAxisId="hr"
              type="monotone"
              dataKey="hr"
              stroke="#ef4444"
              strokeWidth={1}
              dot={false}
              name="Heart Rate"
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
