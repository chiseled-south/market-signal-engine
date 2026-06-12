/**
 * dashboard/server.js - Express dashboard server
 * 
 * Serves the trading dashboard UI and API
 * 
 * Run: node dashboard/server.js
 */

const express = require('express');
const path = require('path');
const { handleRequest } = require('./api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// API Routes
app.get('/api/:endpoint', (req, res) => {
  try {
    const endpoint = '/' + req.params.endpoint;
    const data = handleRequest(endpoint, req);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Start server
function startServer() {
  return app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('  market-signal-engine Dashboard');
    console.log('========================================');
    console.log(`  Server running at http://localhost:${PORT}`);
    console.log('========================================\n');
  });
}

// Run if called directly
if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
