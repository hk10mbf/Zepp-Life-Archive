import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import type { ActivityDay } from '@zepp/core';
import { formatZeppDate } from '@/utils/dates';

export type ActivityMetric = 'steps' | 'distance' | 'calories';

export interface ActivityChartProps {
  data: ActivityDay[];
  metric?: ActivityMetric;
}

interface MetricConfig {
  key: string;
  name: string;
  color: string;
  unit: string;
}

export default function ActivityChart({ data, metric = 'steps' }: ActivityChartProps) {
  if (!data || data.length === 0) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No data available</div>;
  }

  const chartData = data.map(d => ({
    ...d,
    dateLabel: formatZeppDate(d.date, 'dd/MM'),
    distance: d.distance ? (d.distance as number) / 1000 : 0 // Convert to km
  }));

  const getMetricConfig = (): MetricConfig => {
    switch (metric) {
      case 'steps':
        return { key: 'steps', name: 'Steps', color: '#3b82f6', unit: '' };
      case 'distance':
        return { key: 'distance', name: 'Distance (km)', color: '#10b981', unit: ' km' };
      case 'calories':
        return { key: 'calories', name: 'Calories', color: '#f59e0b', unit: ' kcal' };
      default:
        return { key: 'steps', name: 'Steps', color: '#3b82f6', unit: '' };
    }
  };

  const config = getMetricConfig();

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
          stroke={config.color}
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '12px'
          }}
          formatter={(value) => [
            (value as number).toLocaleString() + config.unit,
            config.name
          ]}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey={config.key}
          stroke={config.color}
          strokeWidth={2}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
          name={config.name}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
