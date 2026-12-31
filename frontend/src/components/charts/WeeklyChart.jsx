import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function WeeklyChart({ data }) {
  if (!data || data.length === 0) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No data available</div>;
  }

  const chartData = data.map(d => ({
    ...d,
    dateLabel: format(new Date(d.date), 'EEE')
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
          yAxisId="left"
          stroke="#3b82f6"
          style={{ fontSize: '12px' }}
        />
        <YAxis 
          yAxisId="right"
          orientation="right"
          stroke="#f59e0b"
          style={{ fontSize: '12px' }}
        />
        <Tooltip 
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '12px'
          }}
        />
        <Legend />
        <Line 
          yAxisId="left"
          type="monotone" 
          dataKey="steps" 
          stroke="#3b82f6" 
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
          name="Steps"
        />
        <Line 
          yAxisId="right"
          type="monotone" 
          dataKey="calories" 
          stroke="#f59e0b" 
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
          name="Calories"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
