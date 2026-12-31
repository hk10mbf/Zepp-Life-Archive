import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Activity from './pages/Activity';
import Sleep from './pages/Sleep';
import HeartRate from './pages/HeartRate';
import Body from './pages/Body';
import Settings from './pages/Settings';
import './App.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'activity': return <Activity />;
      case 'sleep': return <Sleep />;
      case 'heartrate': return <HeartRate />;
      case 'body': return <Body />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🏃‍♂️ Zepp Life Archive</h1>
        </div>
        <div className="navbar-menu">
          <button 
            className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-item ${currentPage === 'activity' ? 'active' : ''}`}
            onClick={() => setCurrentPage('activity')}
          >
            🏃 Activity
          </button>
          <button 
            className={`nav-item ${currentPage === 'sleep' ? 'active' : ''}`}
            onClick={() => setCurrentPage('sleep')}
          >
            😴 Sleep
          </button>
          <button 
            className={`nav-item ${currentPage === 'heartrate' ? 'active' : ''}`}
            onClick={() => setCurrentPage('heartrate')}
          >
            ❤️ Heart Rate
          </button>
          <button 
            className={`nav-item ${currentPage === 'body' ? 'active' : ''}`}
            onClick={() => setCurrentPage('body')}
          >
            ⚖️ Body
          </button>
          <button 
            className={`nav-item ${currentPage === 'settings' ? 'active' : ''}`}
            onClick={() => setCurrentPage('settings')}
          >
            ⚙️ Settings
          </button>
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
