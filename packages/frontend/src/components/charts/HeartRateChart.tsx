import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import type { DailyHeartRate } from '@zepp/core';
import { formatZeppDate } from '@/utils/dates';

export type HeartRateChartType = 'trend' | 'zones';

export interface HeartRateChartProps {
  data: DailyHeartRate[];
  chartType?: HeartRateChartType;
}

const ZONE_LABELS = [
  'Zone 1 (<100)',
  'Zone 2 (100-120)',
  'Zone 3 (120-140)',
  'Zone 4 (140-160)',
  'Zone 5 (>160)'
] as const;

export default function HeartRateChart({ data, chartType = 'trend' }: HeartRateChartProps) {
  if (!data || data.length === 0) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No heart rate data available</div>;
  }

  if (chartType === 'trend') {
    const chartData = data.map(d => ({
      ...d,
      dateLabel: formatZeppDate(d.date, 'dd/MM')
    }));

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
            stroke="#64748b"
            style={{ fontSize: '12px' }}
            label={{ value: 'BPM', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12px'
            }}
            formatter={(value) => [Math.round(value as number) + ' bpm']}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="max_hr"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ r: 3 }}
            name="Max HR"
          />
          <Line
            type="monotone"
            dataKey="avg_hr"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 3 }}
            name="Avg HR"
          />
          <Line
            type="monotone"
            dataKey="min_hr"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 3 }}
            name="Min HR"
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  // HR Zones Pie Chart
  const calculateZones = () => {
    const zones: Record<string, number> = {
      'Zone 1 (<100)': 0,
      'Zone 2 (100-120)': 0,
      'Zone 3 (120-140)': 0,
      'Zone 4 (140-160)': 0,
      'Zone 5 (>160)': 0
    };

    data.forEach(d => {
      const avgHR = d.avg_hr ?? 0;
      if (avgHR < 100) zones['Zone 1 (<100)']++;
      else if (avgHR < 120) zones['Zone 2 (100-120)']++;
      else if (avgHR < 140) zones['Zone 3 (120-140)']++;
      else if (avgHR < 160) zones['Zone 4 (140-160)']++;
      else zones['Zone 5 (>160)']++;
    });

    return ZONE_LABELS.map(name => ({ name, value: zones[name] }));
  };

  const zoneData = calculateZones();
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#dc2626'];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={zoneData}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) =>
            `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`
          }
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {zoneData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
