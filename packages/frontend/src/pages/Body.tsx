import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { api } from '@/api/client';
import { formatZeppDate } from '@/utils/dates';
import SummaryCard from '@/components/cards/SummaryCard';
import type { BodyHistoryResponse, BodyMeasurement } from '@zepp/core';
import './Body.css';

export default function Body() {
  const [data, setData] = useState<BodyHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const result = await api.getBodyHistory(90);
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="body-page loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading body data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="body-page">
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>
          Error: {error}
        </div>
      </div>
    );
  }

  const records = data?.data || [];
  // API returns oldest-first; latest measurement is the last element
  const latest: BodyMeasurement = records[records.length - 1] ?? {};

  const chartData = records.map(d => ({
    ...d,
    dateLabel: formatZeppDate(d.time ?? d.date, 'dd/MM')
  })).reverse(); // Reverse to show oldest to newest

  const bmiCategory = (bmi: number | null | undefined): string => {
    if (bmi == null) return '';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  return (
    <div className="body-page">
      <div className="page-header">
        <h1>⚖️ Body Measurements</h1>
        <p className="page-description">Track your weight, BMI, and body composition over time</p>
      </div>

      {/* Latest Measurements */}
      {latest.weight ? (
        <>
          <div className="body-section">
            <h2>📊 Current Measurements</h2>
            <div className="measurements-grid">
              <div className="measurement-card">
                <div className="measurement-icon">⚖️</div>
                <div className="measurement-content">
                  <div className="measurement-label">Weight</div>
                  <div className="measurement-value">{latest.weight} kg</div>
                  <div className="measurement-date">
                    {formatZeppDate(latest.time ?? latest.date, 'dd/MM/yyyy HH:mm') || (latest.date ?? latest.time)}
                  </div>
                </div>
              </div>

              <div className="measurement-card">
                <div className="measurement-icon">📏</div>
                <div className="measurement-content">
                  <div className="measurement-label">Height</div>
                  <div className="measurement-value">{latest.height} cm</div>
                  <div className="measurement-date">
                    {formatZeppDate(latest.time ?? latest.date, 'dd/MM/yyyy HH:mm') || (latest.date ?? latest.time)}
                  </div>
                </div>
              </div>

              <div className="measurement-card">
                <div className="measurement-icon">📊</div>
                <div className="measurement-content">
                  <div className="measurement-label">BMI</div>
                  <div className="measurement-value">{latest.bmi?.toFixed(1)}</div>
                  <div className="measurement-date">
                    {bmiCategory(latest.bmi)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Body Composition */}
          <div className="body-section">
            <h2>🧬 Body Composition</h2>
            <div className="composition-grid">
              {latest.fatRate != null && (
                <div className="composition-item">
                  <span className="composition-label">Body Fat</span>
                  <span className="composition-value">{latest.fatRate?.toFixed(1)}%</span>
                </div>
              )}
              {latest.muscleRate != null && (
                <div className="composition-item">
                  <span className="composition-label">Muscle</span>
                  <span className="composition-value">{latest.muscleRate?.toFixed(1)}%</span>
                </div>
              )}
              {latest.bodyWaterRate != null && (
                <div className="composition-item">
                  <span className="composition-label">Body Water</span>
                  <span className="composition-value">{latest.bodyWaterRate?.toFixed(1)}%</span>
                </div>
              )}
              {latest.boneMass != null && (
                <div className="composition-item">
                  <span className="composition-label">Bone Mass</span>
                  <span className="composition-value">{latest.boneMass?.toFixed(1)} kg</span>
                </div>
              )}
              {latest.metabolism != null && (
                <div className="composition-item">
                  <span className="composition-label">Basal Metabolism</span>
                  <span className="composition-value">{latest.metabolism} kcal</span>
                </div>
              )}
              {latest.visceralFat != null && (
                <div className="composition-item">
                  <span className="composition-label">Visceral Fat</span>
                  <span className="composition-value">{latest.visceralFat}</span>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}

      {/* Weight Trend Chart */}
      {chartData.length > 1 && (
        <div className="body-section">
          <h2>📈 Weight Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="dateLabel"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#10b981"
                style={{ fontSize: '12px' }}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                formatter={(value) => [(value as number) + ' kg', 'Weight']}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                name="Weight (kg)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* BMI Trend Chart */}
      {chartData.length > 1 && (
        <div className="body-section">
          <h2>📊 BMI Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="dateLabel"
                stroke="#64748b"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#3b82f6"
                style={{ fontSize: '12px' }}
                domain={['dataMin - 1', 'dataMax + 1']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                formatter={(value) => [(value as number | undefined)?.toFixed(1), 'BMI']}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="bmi"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                name="BMI"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Historical Data Table */}
      {records.length > 0 && (
        <div className="body-section">
          <h2>📋 Measurement History</h2>
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight</th>
                  <th>BMI</th>
                  <th>Body Fat</th>
                  <th>Muscle</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 20).map((record, idx) => (
                  <tr key={idx}>
                    <td>{formatZeppDate(record.time ?? record.date, 'dd/MM/yyyy') || (record.date ?? record.time)}</td>
                    <td>{record.weight} kg</td>
                    <td>{(record.bmi as number | undefined)?.toFixed(1)}</td>
                    <td>{record.fatRate != null ? `${record.fatRate.toFixed(1)}%` : 'N/A'}</td>
                    <td>{record.muscleRate != null ? `${record.muscleRate.toFixed(1)}%` : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {records.length === 0 && (
        <div className="body-section">
          <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
            No body measurement data available
          </p>
        </div>
      )}
    </div>
  );
}
