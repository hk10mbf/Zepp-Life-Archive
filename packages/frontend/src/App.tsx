import React, { useState } from 'react';
import Dashboard from '@/pages/Dashboard';
import Activity from '@/pages/Activity';
import Sleep from '@/pages/Sleep';
import HeartRate from '@/pages/HeartRate';
import Body from '@/pages/Body';
import Settings from '@/pages/Settings';
import './App.css';

type Page = 'dashboard' | 'activity' | 'sleep' | 'heartrate' | 'body' | 'settings';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'activity': return <Activity />;
      case 'sleep': return <Sleep />;
      case 'heartrate': return <HeartRate />;
      case 'body': return <Body />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  const navItems: { id: Page; icon: string; label: string }[] = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'activity', icon: '🏃', label: 'Activity' },
    { id: 'sleep', icon: '😴', label: 'Sleep' },
    { id: 'heartrate', icon: '❤️', label: 'Heart Rate' },
    { id: 'body', icon: '⚖️', label: 'Body' },
    { id: 'settings', icon: '⚙️', label: 'Settings' }
  ];

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🏃‍♂️ Zepp Life Archive</h1>
        </div>
        <div className="navbar-menu">
          {navItems.map(item => (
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
        {renderPage()}
      </main>

      <footer className="footer">
        <p>Zepp Life Archive • Health Data Visualization</p>
      </footer>
    </div>
  );
}
