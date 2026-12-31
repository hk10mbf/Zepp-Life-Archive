import React from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import type { SleepDay } from '@zepp/core';
import { formatZeppDate } from '@/utils/dates';

export type SleepChartType = 'duration' | 'breakdown';

export interface SleepChartProps {
  data: SleepDay[];
  chartType?: SleepChartType;
}

export default function SleepChart({ data, chartType = 'duration' }: SleepChartProps) {
  if (!data || data.length === 0) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No sleep data available</div>;
  }

  const chartData = data.map(d => ({
    ...d,
    dateLabel: formatZeppDate(d.date, 'dd/MM'),
    totalHours: ((d.deepSleepTime ?? 0) + (d.shallowSleepTime ?? 0)) / 60,
    deepHours: (d.deepSleepTime ?? 0) / 60,
    lightHours: (d.shallowSleepTime ?? 0) / 60,
    wakeHours: (d.wakeTime ?? 0) / 60
  }));

  if (chartType === 'duration') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="dateLabel"
            stroke="#64748b"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#8b5cf6"
            style={{ fontSize: '12px' }}
            label={{ value: 'Hours', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12px'
            }}
            formatter={(value) => [(value as number).toFixed(1) + ' hours', 'Sleep Duration']}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="totalHours"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            name="Total Sleep"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // Breakdown chart (stacked area)
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="dateLabel"
          stroke="#64748b"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#64748b"
          style={{ fontSize: '12px' }}
          label={{ value: 'Hours', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '12px'
          }}
          formatter={(value) => [(value as number).toFixed(1) + ' hours']}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="deepHours"
          stackId="1"
          stroke="#6366f1"
          fill="#6366f1"
          name="Deep Sleep"
        />
        <Area
          type="monotone"
          dataKey="lightHours"
          stackId="1"
          stroke="#60a5fa"
          fill="#60a5fa"
          name="Light Sleep"
        />
        <Area
          type="monotone"
          dataKey="wakeHours"
          stackId="1"
          stroke="#94a3b8"
          fill="#94a3b8"
          name="Wake Time"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
