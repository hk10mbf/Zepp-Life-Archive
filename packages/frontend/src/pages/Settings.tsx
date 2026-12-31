import React, { useState, useEffect } from 'react';
import { api } from '@/api/client';
import { formatZeppDate } from '@/utils/dates';
import type { DateRangesResponse, StatsOverview } from '@zepp/core';
import './Settings.css';

export default function Settings() {
  const [dateRanges, setDateRanges] = useState<DateRangesResponse | null>(null);
  const [stats, setStats] = useState<StatsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const [ranges, overview] = await Promise.all([api.getDateRange(), api.getStatsOverview()]);
        setDateRanges(ranges);
        setStats(overview);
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
      <div className="settings-page loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="settings-page">
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>⚙️ Settings</h1>
        <p className="page-description">System information and configuration</p>
      </div>

      {/* Data Range Information */}
      <div className="settings-section">
        <h2>📅 Data Range</h2>
        <div className="info-grid">
          {dateRanges?.activity && (
            <>
              <div className="info-item">
                <span className="info-label">Activity Data:</span>
                <span className="info-value">
                  {formatZeppDate(dateRanges.activity.firstDate)} -{' '}
                  {formatZeppDate(dateRanges.activity.lastDate)}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Activity Records:</span>
                <span className="info-value">
                  {(dateRanges.activity.count ?? 0).toLocaleString()}
                </span>
              </div>
            </>
          )}
          {dateRanges?.heartRate && (
            <>
              <div className="info-item">
                <span className="info-label">Heart Rate Data:</span>
                <span className="info-value">
                  {formatZeppDate(dateRanges.heartRate.firstDate)} -{' '}
                  {formatZeppDate(dateRanges.heartRate.lastDate)}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Heart Rate Records:</span>
                <span className="info-value">
                  {(dateRanges.heartRate.count ?? 0).toLocaleString()}
                </span>
              </div>
            </>
          )}
          {dateRanges?.sleep && (
            <>
              <div className="info-item">
                <span className="info-label">Sleep Data:</span>
                <span className="info-value">
                  {formatZeppDate(dateRanges.sleep.firstDate)} -{' '}
                  {formatZeppDate(dateRanges.sleep.lastDate)}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Sleep Records:</span>
                <span className="info-value">{(dateRanges.sleep.count ?? 0).toLocaleString()}</span>
              </div>
            </>
          )}
          {dateRanges?.body && (
            <>
              <div className="info-item">
                <span className="info-label">Body Data:</span>
                <span className="info-value">
                  {formatZeppDate(dateRanges.body.firstDate)} -{' '}
                  {formatZeppDate(dateRanges.body.lastDate)}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Body Records:</span>
                <span className="info-value">{(dateRanges.body.count ?? 0).toLocaleString()}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Statistics Overview */}
      {stats && (
        <div className="settings-section">
          <h2>📊 Statistics Overview</h2>
          <div className="stats-grid">
            <div className="stat-card blue">
              <div className="stat-label">Total Records</div>
              <div className="stat-value">{stats.totalRecords?.toLocaleString() || 0}</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Activity Days</div>
              <div className="stat-value">{stats.counts?.activity?.toLocaleString() || 0}</div>
            </div>
            <div className="stat-card orange">
              <div className="stat-label">Sleep Nights</div>
              <div className="stat-value">{stats.counts?.sleep?.toLocaleString() || 0}</div>
            </div>
            <div className="stat-card red">
              <div className="stat-label">Body Measurements</div>
              <div className="stat-value">{stats.counts?.body?.toLocaleString() || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* Export Options */}
      <div className="settings-section">
        <h2>💾 Export Data</h2>
        <div className="export-buttons">
          <button className="export-btn" disabled title="Coming soon">
            📄 Export as JSON
          </button>
          <button className="export-btn" disabled title="Coming soon">
            📊 Export as CSV
          </button>
          <button className="export-btn" disabled title="Coming soon">
            📈 Export as Excel
          </button>
        </div>
        <p style={{ marginTop: '16px', color: '#64748b', fontSize: '14px' }}>
          Export functionality coming soon. All your data is stored locally in SQLite database.
        </p>
      </div>

      {/* About */}
      <div className="settings-section">
        <h2>ℹ️ About</h2>
        <div className="about-content">
          <h3>Zepp Life Archive</h3>
          <p>
            A personal health data visualization dashboard built to analyze and explore data
            exported from the Zepp Life (formerly Mi Fit) app. This project helps you understand
            your activity, sleep, heart rate, and body metrics over time.
          </p>

          <h3>Tech Stack</h3>
          <div className="tech-stack">
            <span className="tech-tag">React 18.2</span>
            <span className="tech-tag">Vite 5.0</span>
            <span className="tech-tag">Node.js 22</span>
            <span className="tech-tag">Express 5</span>
            <span className="tech-tag">SQLite (sql.js)</span>
            <span className="tech-tag">Recharts 2.10</span>
            <span className="tech-tag">TypeScript</span>
            <span className="tech-tag">Yarn Workspaces</span>
          </div>

          <h3>Data Privacy</h3>
          <p>
            All your health data is stored locally on your machine. No data is sent to external
            servers. The application runs entirely offline after the initial setup.
          </p>

          <h3>Version</h3>
          <p>v1.0.0 - December 2024</p>
        </div>
      </div>
    </div>
  );
}
