import React, { lazy, Suspense, useState } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import './App.css';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Activity = lazy(() => import('@/pages/Activity'));
const Sleep = lazy(() => import('@/pages/Sleep'));
const HeartRate = lazy(() => import('@/pages/HeartRate'));
const Body = lazy(() => import('@/pages/Body'));
const Sport = lazy(() => import('@/pages/Sport'));
const Settings = lazy(() => import('@/pages/Settings'));

type Page = 'dashboard' | 'activity' | 'sleep' | 'heartrate' | 'body' | 'sport' | 'settings';

const pages: Record<Page, React.LazyExoticComponent<React.ComponentType>> = {
  dashboard: Dashboard,
  activity: Activity,
  sleep: Sleep,
  heartrate: HeartRate,
  body: Body,
  sport: Sport,
  settings: Settings,
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const PageComponent = pages[currentPage];

  const navItems: { id: Page; icon: string; label: string }[] = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'activity', icon: '🏃', label: 'Activity' },
    { id: 'sleep', icon: '😴', label: 'Sleep' },
    { id: 'heartrate', icon: '❤️', label: 'Heart Rate' },
    { id: 'body', icon: '⚖️', label: 'Body' },
    { id: 'sport', icon: '🏅', label: 'Sport' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🏃‍♂️ Zepp Life Archive</h1>
        </div>
        <div className="navbar-menu">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="main-content">
        <ErrorBoundary>
          <Suspense
            fallback={
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading...</p>
              </div>
            }
          >
            <PageComponent />
          </Suspense>
        </ErrorBoundary>
      </main>

      <footer className="footer">
        <p>Zepp Life Archive • Health Data Visualization</p>
      </footer>
    </div>
  );
}
