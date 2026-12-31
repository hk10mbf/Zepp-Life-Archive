import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import './App.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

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
            className="nav-item"
            disabled
            title="Coming soon"
          >
            📈 Analytics
          </button>
          <button 
            className="nav-item"
            disabled
            title="Coming soon"
          >
            📅 Timeline
          </button>
        </div>
      </nav>

      <main className="main-content">
        {currentPage === 'dashboard' && <Dashboard />}
      </main>

      <footer className="footer">
        <p>Zepp Life Archive • Health Data Visualization</p>
      </footer>
    </div>
  );
}
