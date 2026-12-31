import React, { useState } from 'react';
import { format, subDays } from 'date-fns';
import './DateRangePicker.css';

export interface DateRangePickerProps {
  onRangeChange: (from: string, to: string) => void;
  initialPreset?: number;
  /** ISO date presets count back from (defaults to today). Use the dataset's last data date. */
  anchorDate?: string;
}

export default function DateRangePicker({
  onRangeChange,
  initialPreset = 30,
  anchorDate
}: DateRangePickerProps) {
  const [preset, setPreset] = useState(initialPreset);
  const [customMode, setCustomMode] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const endDate = anchorDate ? new Date(`${anchorDate}T00:00:00`) : new Date();
  const maxDate = format(endDate, 'yyyy-MM-dd');

  const handlePresetChange = (days: number) => {
    setPreset(days);
    setCustomMode(false);
    const to = maxDate;
    const from = format(subDays(endDate, days - 1), 'yyyy-MM-dd');
    onRangeChange(from, to);
  };

  const handleCustomApply = () => {
    if (fromDate && toDate) {
      onRangeChange(fromDate, toDate);
    }
  };

  const handleCustomToggle = () => {
    setCustomMode(!customMode);
  };

  return (
    <div className="date-range-picker">
      <div className="preset-buttons">
        <button
          className={`preset-btn ${preset === 7 && !customMode ? 'active' : ''}`}
          onClick={() => handlePresetChange(7)}
        >
          Last 7 Days
        </button>
        <button
          className={`preset-btn ${preset === 30 && !customMode ? 'active' : ''}`}
          onClick={() => handlePresetChange(30)}
        >
          Last 30 Days
        </button>
        <button
          className={`preset-btn ${preset === 90 && !customMode ? 'active' : ''}`}
          onClick={() => handlePresetChange(90)}
        >
          Last 90 Days
        </button>
        <button
          className={`preset-btn ${customMode ? 'active' : ''}`}
          onClick={handleCustomToggle}
        >
          Custom Range
        </button>
      </div>

      {customMode && (
        <div className="custom-range">
          <div className="date-input-group">
            <label>From:</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="date-input-group">
            <label>To:</label>
            <input
              type="date"
              value={toDate}
              max={maxDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <button
            className="apply-btn"
            onClick={handleCustomApply}
            disabled={!fromDate || !toDate}
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
