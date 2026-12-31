import React from 'react';
import './HeatmapCalendar.css';
import type { ActivityDay } from '@zepp/core';
import { formatZeppDate, parseZeppDate } from '@/utils/dates';

export interface HeatmapCalendarProps {
  data: ActivityDay[];
}

export default function HeatmapCalendar({ data }: HeatmapCalendarProps) {
  if (!data || data.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
        No heatmap data available
      </div>
    );
  }

  // Find max steps to normalize colors
  const maxSteps = Math.max(...data.map((d) => (d.steps as number) || 0));

  const getIntensityClass = (steps: number | undefined): string => {
    if (!steps || steps === 0) return 'intensity-0';
    const percent = (steps / maxSteps) * 100;
    if (percent < 20) return 'intensity-1';
    if (percent < 40) return 'intensity-2';
    if (percent < 60) return 'intensity-3';
    if (percent < 80) return 'intensity-4';
    return 'intensity-5';
  };

  return (
    <div className="heatmap-calendar">
      <div className="heatmap-grid">
        {data.map((day) => (
          <div
            key={day.date}
            className={`heatmap-cell ${getIntensityClass(day.steps as number | undefined)}`}
            title={`${formatZeppDate(day.date)}: ${((day.steps as number) || 0).toLocaleString()} steps`}
          >
            <span className="cell-date">{parseZeppDate(day.date)?.getDate() ?? ''}</span>
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span className="legend-label">Less</span>
        <div className="legend-gradient">
          <div className="legend-box intensity-0"></div>
          <div className="legend-box intensity-1"></div>
          <div className="legend-box intensity-2"></div>
          <div className="legend-box intensity-3"></div>
          <div className="legend-box intensity-4"></div>
          <div className="legend-box intensity-5"></div>
        </div>
        <span className="legend-label">More</span>
      </div>
    </div>
  );
}
