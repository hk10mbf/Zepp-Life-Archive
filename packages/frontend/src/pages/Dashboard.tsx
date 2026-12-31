import React from 'react';
import { useHealthData } from '@/hooks/useHealthData';
import { api } from '@/api/client';
import SummaryCard from '@/components/cards/SummaryCard';
import WeeklyChart from '@/components/charts/WeeklyChart';
import { formatZeppDate } from '@/utils/dates';
import type { ActivityDay, BodyMeasurement, HeartRateStats, SleepDay } from '@zepp/core';
import './Dashboard.css';

export default function Dashboard() {
  const { data: summary, loading: summaryLoading } = useHealthData(api.getDashboardSummary);
  const { data: weekly, loading: weeklyLoading } = useHealthData(api.getWeeklyTrend);
  const { data: stats, loading: statsLoading } = useHealthData(api.getStatsOverview);

  if (summaryLoading || weeklyLoading || statsLoading) {
    return (
      <div className="dashboard loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const activity: ActivityDay = summary?.activity ?? {};
  const heartRate: HeartRateStats = summary?.heartRate ?? {};
  const sleep: SleepDay = summary?.sleep ?? {};
  const body: BodyMeasurement = summary?.body ?? {};

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 Dashboard</h1>
        <p className="dashboard-date">Today: {formatZeppDate(summary?.date) || 'N/A'}</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <SummaryCard
          icon="👟"
          title="Steps"
          value={activity.steps}
          subtitle={`Distance: ${activity.distance ? `${(activity.distance as number).toFixed(2)} km` : 'N/A'}`}
          color="blue"
        />
        <SummaryCard
          icon="❤️"
          title="Heart Rate"
          value={heartRate.avg_hr ? Math.round(heartRate.avg_hr) : null}
          unit="bpm"
          subtitle={
            heartRate.min_hr && heartRate.max_hr
              ? `Range: ${Math.round(heartRate.min_hr)}-${Math.round(heartRate.max_hr)}`
              : 'No data today'
          }
          color="red"
        />
        <SummaryCard
          icon="😴"
          title="Sleep"
          value={
            sleep.deepSleepTime && sleep.shallowSleepTime
              ? ((sleep.deepSleepTime + sleep.shallowSleepTime) / 60).toFixed(1)
              : null
          }
          unit="hours"
          subtitle={
            sleep.deepSleepTime ? `Deep: ${(sleep.deepSleepTime / 60).toFixed(1)}h` : 'Last night'
          }
          color="purple"
        />
        <SummaryCard
          icon="🔥"
          title="Calories"
          value={activity.calories}
          unit="kcal"
          subtitle="Active burn"
          color="orange"
        />
      </div>

      {/* Weekly Trend Chart */}
      <div className="dashboard-section">
        <h2>📈 Weekly Trend</h2>
        <div className="chart-container">
          <WeeklyChart data={weekly?.data || []} />
        </div>
        {weekly?.summary && (
          <div className="weekly-summary">
            <div className="summary-item">
              <span className="label">Total Steps:</span>
              <span className="value">{weekly.summary.totalSteps?.toLocaleString()}</span>
            </div>
            <div className="summary-item">
              <span className="label">Avg Steps:</span>
              <span className="value">{weekly.summary.avgSteps?.toLocaleString()}</span>
            </div>
            <div className="summary-item">
              <span className="label">Total Calories:</span>
              <span className="value">{weekly.summary.totalCalories?.toLocaleString()} kcal</span>
            </div>
          </div>
        )}
      </div>

      {/* All-Time Records */}
      {stats?.records && (
        <div className="dashboard-section">
          <h2>🏆 All-Time Records</h2>
          <div className="records-grid">
            {stats.records.maxSteps && (
              <div className="record-card">
                <div className="record-icon">👟</div>
                <div className="record-content">
                  <div className="record-label">Max Steps</div>
                  <div className="record-value">
                    {stats.records.maxSteps.steps?.toLocaleString()}
                  </div>
                  <div className="record-date">{formatZeppDate(stats.records.maxSteps.date)}</div>
                </div>
              </div>
            )}
            {stats.records.minRestingHR && (
              <div className="record-card">
                <div className="record-icon">❤️</div>
                <div className="record-content">
                  <div className="record-label">Lowest Resting HR</div>
                  <div className="record-value">
                    {Math.round(stats.records.minRestingHR.min_hr ?? 0)} bpm
                  </div>
                  <div className="record-date">
                    {formatZeppDate(stats.records.minRestingHR.date)}
                  </div>
                </div>
              </div>
            )}
            {stats.records.bestSleep && (
              <div className="record-card">
                <div className="record-icon">😴</div>
                <div className="record-content">
                  <div className="record-label">Best Sleep</div>
                  <div className="record-value">
                    {((stats.records.bestSleep.total ?? 0) / 60).toFixed(1)}h
                  </div>
                  <div className="record-date">{formatZeppDate(stats.records.bestSleep.date)}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Body Measurement */}
      {body.weight && (
        <div className="dashboard-section">
          <h2>⚖️ Latest Body Measurement</h2>
          <div className="body-info">
            <div className="body-item">
              <span className="label">Weight:</span>
              <span className="value">{body.weight} kg</span>
            </div>
            <div className="body-item">
              <span className="label">BMI:</span>
              <span className="value">{(body.bmi as number | undefined)?.toFixed(1)}</span>
            </div>
            {body.fatRate ? (
              <div className="body-item">
                <span className="label">Body Fat:</span>
                <span className="value">{(body.fatRate as number).toFixed(1)}%</span>
              </div>
            ) : null}
            {body.muscleRate ? (
              <div className="body-item">
                <span className="label">Muscle:</span>
                <span className="value">{(body.muscleRate as number).toFixed(1)}%</span>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
