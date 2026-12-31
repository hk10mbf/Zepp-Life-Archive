# Zepp Life Frontend

React dashboard for visualizing health data from Zepp Life Archive.

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Usage

**Prerequisites:** Backend API must be running on `http://localhost:3000`

```bash
# Terminal 1: Start backend
cd ..
npm run server

# Terminal 2: Start frontend
npm run dev
```

Then open http://localhost:5173

## Features

- 📊 Dashboard with today's summary
- 📈 Weekly trend charts (steps, calories)
- 🏆 All-time records
- ⚖️ Body measurements
- 📱 Responsive design

## Tech Stack

- React 18
- Vite (build tool)
- Recharts (charts)
- date-fns (date formatting)
