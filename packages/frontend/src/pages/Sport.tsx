import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '@/api/client';
import SummaryCard from '@/components/cards/SummaryCard';
import { formatZeppDate } from '@/utils/dates';
import type { SportSession, SportSessionsResponse } from '@zepp/core';
import './Sport.css';

function formatDuration(seconds?: number | null): string {
  if (seconds == null) return 'N/A';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
}

function formatPace(pace?: number | null): string {
  if (pace == null) return 'N/A';
  const minutes = Math.floor(pace);
  const secs = Math.round((pace - minutes) * 60);
  return `${minutes}:${String(secs).padStart(2, '0')} /km`;
}

const SPORT_TYPE_LABELS: Record<number, string> = {
  1: 'Run',
  2: 'Walk',
  3: 'Ride',
  9: 'Treadmill',
  10: 'Indoor Ride',
};

export default function Sport() {
  const [data, setData] = useState<SportSessionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const result = await api.getSportSessions(100);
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
      <div className="sport-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading sport sessions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sport-page">
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>
      </div>
    );
  }

  const sessions = data?.data || [];
  const totalDistance = sessions.reduce((s, d) => s + (d.distanceM ?? 0), 0);
  const totalCalories = sessions.reduce((s, d) => s + (d.caloriesKcal ?? 0), 0);
  const totalDuration = sessions.reduce((s, d) => s + (d.sportTimeSec ?? 0), 0);

  const chartData = sessions
    .map((d) => ({
      ...d,
      dateLabel: formatZeppDate(d.startTime, 'dd/MM/yy'),
      distanceKm: (d.distanceM ?? 0) / 1000,
    }))
    .reverse();

  return (
    <div className="sport-page">
      <div className="page-header">
        <h1>🏅 Sport Sessions</h1>
        <p className="page-description">Your recorded workouts and activities</p>
      </div>

      <div className="summary-cards">
        <SummaryCard
          icon="🏃"
          title="Sessions"
          value={sessions.length}
          subtitle="Total recorded"
          color="blue"
        />
        <SummaryCard
          icon="📏"
          title="Total Distance"
          value={totalDistance > 0 ? (totalDistance / 1000).toFixed(1) : null}
          unit="km"
          color="green"
        />
        <SummaryCard
          icon="⏱️"
          title="Total Time"
          value={totalDuration > 0 ? formatDuration(totalDuration) : null}
          color="purple"
        />
        <SummaryCard
          icon="🔥"
          title="Total Calories"
          value={totalCalories > 0 ? Math.round(totalCalories) : null}
          unit="kcal"
          color="orange"
        />
      </div>

      {chartData.length > 1 && (
        <div className="sport-section">
          <h2>📊 Distance per Session</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="dateLabel" stroke="#64748b" style={{ fontSize: '12px' }} />
              <YAxis stroke="#10b981" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value) => [(value as number).toFixed(2) + ' km', 'Distance']}
              />
              <Bar dataKey="distanceKm" fill="#10b981" name="Distance (km)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="sport-section">
        <h2>📋 Session History</h2>
        {sessions.length > 0 ? (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Duration</th>
                  <th>Distance</th>
                  <th>Avg Pace</th>
                  <th>Calories</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s: SportSession, idx: number) => (
                  <tr key={idx}>
                    <td>{formatZeppDate(s.startTime)}</td>
                    <td>
                      {(s.type != null && SPORT_TYPE_LABELS[s.type]) || `Type ${s.type ?? '?'}`}
                    </td>
                    <td>{formatDuration(s.sportTimeSec)}</td>
                    <td>{s.distanceM != null ? `${(s.distanceM / 1000).toFixed(2)} km` : 'N/A'}</td>
                    <td>{formatPace(s.avgPacePerM)}</td>
                    <td>{s.caloriesKcal != null ? `${s.caloriesKcal} kcal` : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '40px' }}>
            No sport sessions recorded
          </p>
        )}
      </div>
    </div>
  );
}
