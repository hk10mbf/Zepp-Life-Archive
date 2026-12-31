import React from 'react';
import './SummaryCard.css';

export interface SummaryCardProps {
  icon: React.ReactNode;
  title: string;
  value: number | string | null | undefined;
  unit?: string;
  subtitle?: React.ReactNode;
  color?: string;
}

export default function SummaryCard({
  icon,
  title,
  value,
  unit,
  subtitle,
  color = 'blue'
}: SummaryCardProps) {
  return (
    <div className={`summary-card summary-card-${color}`}>
      <div className="summary-card-header">
        <span className="summary-card-icon">{icon}</span>
        <span className="summary-card-title">{title}</span>
      </div>
      <div className="summary-card-value">
        {value !== null && value !== undefined ? (
          <>
            <span className="value-number">{value.toLocaleString()}</span>
            {unit && <span className="value-unit">{unit}</span>}
          </>
        ) : (
          <span className="value-na">N/A</span>
        )}
      </div>
      {subtitle && (
        <div className="summary-card-subtitle">{subtitle}</div>
      )}
    </div>
  );
}
