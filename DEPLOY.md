/* dashboard/frontend/styles.css */

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: #0d1117;
  color: #c9d1d9;
  min-height: 100vh;
}

.dashboard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

/* Header */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #161b22;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid #30363d;
}

.logo {
  font-size: 1.4rem;
  font-weight: 600;
  color: #58a6ff;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
}

#status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #238636;
}

#status-dot.offline {
  background: #da3633;
}

#status-text {
  font-size: 0.85rem;
  color: #238636;
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

@media (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: 1fr;
  }
}

/* Cards */
.card {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 20px;
}

.card h2 {
  font-size: 0.9rem;
  color: #8b949e;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Status Grid */
.status-grid, .perf-grid, .health-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.status-item, .perf-item, .health-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-item label, .perf-item label, .health-item label {
  font-size: 0.75rem;
  color: #8b949e;
}

.status-item span, .perf-item span, .health-item span {
  font-size: 1rem;
  font-weight: 500;
}

.perf-item .large {
  font-size: 1.4rem;
  color: #58a6ff;
}

/* Trade Info */
.trade-info {
  min-height: 80px;
}

.no-trade {
  color: #8b949e;
  text-align: center;
  padding: 20px;
}

.trade-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.trade-direction {
  grid-column: 1 / -1;
  font-size: 1.2rem;
  font-weight: 600;
}

.trade-direction.long {
  color: #3fb950;
}

.trade-direction.short {
  color: #f85149;
}

/* Tables */
.session-table, .signals-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.session-table th, .signals-table th {
  text-align: left;
  padding: 8px;
  color: #8b949e;
  border-bottom: 1px solid #30363d;
}

.session-table td, .signals-table td {
  padding: 8px;
  border-bottom: 1px solid #21262d;
}

.signals-table .long {
  color: #3fb950;
}

.signals-table .short {
  color: #f85149;
}

/* Health */
.healthy {
  color: #3fb950;
}

.warning {
  color: #d29922;
}

.error {
  color: #f85149;
}

/* Canvas */
#equity-chart {
  width: 100%;
  height: 150px;
  background: #0d1117;
  border-radius: 4px;
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #161b22;
}

::-webkit-scrollbar-thumb {
  background: #30363d;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #484f58;
}
