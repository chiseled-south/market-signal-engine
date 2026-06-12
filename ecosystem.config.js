/**
 * dashboard/api.js - Dashboard API endpoints
 * 
 * Exposes trading data via REST endpoints
 */

const fs = require('fs');
const path = require('path');

// Paths
const STATE_FILE = path.join(__dirname, '..', 'state', 'state.json');
const CONFIG_FILE = path.join(__dirname, '..', 'config', 'defaultConfig.json');
const LOGS_DIR = path.join(__dirname, '..', 'logs');

/**
 * Load state
 */
function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('[API] State load error:', e.message);
  }
  return null;
}

/**
 * Load config
 */
function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('[API] Config load error:', e.message);
  }
  return null;
}

/**
 * Get system status
 */
function getStatus() {
  const state = loadState();
  const config = loadConfig();
  
  return {
    online: true,
    market: config?.market || 'N/A',
    lastUpdated: state?.lastUpdated || null,
    accountBalance: state?.accountBalance || 0,
    activeTrade: state?.activeTrades?.[0] || null,
    version: require('../package.json').version,
    timestamp: new Date().toISOString()
  };
}

/**
 * Get performance metrics
 */
function getPerformance() {
  const state = loadState();
  const analytics = state?.analytics || {};
  
  return {
    totalTrades: analytics.totalTrades || 0,
    winningTrades: analytics.winningTrades || 0,
    losingTrades: analytics.losingTrades || 0,
    winRate: analytics.totalTrades > 0 
      ? (analytics.winningTrades / analytics.totalTrades * 100).toFixed(1) + '%'
      : '0%',
    expectancy: analytics.expectancy || 0,
    profitFactor: analytics.profitFactor || 0,
    maxDrawdown: analytics.maxDrawdown || 0,
    currentEquity: state?.accountBalance || 0,
    peakEquity: analytics.peakEquity || state?.accountBalance || 0,
    totalPips: analytics.totalPips || 0,
    timestamp: new Date().toISOString()
  };
}

/**
 * Get trade history
 */
function getTrades(limit = 20) {
  const state = loadState();
  const trades = state?.tradeHistory || [];
  return trades.slice(-limit).reverse();
}

/**
 * Get equity curve data
 */
function getEquity() {
  const state = loadState();
  const trades = state?.tradeHistory || [];
  
  let equity = state?.accountBalance || 10000;
  const equityCurve = trades.map(trade => {
    equity += trade.pnl || 0;
    return {
      timestamp: trade.timestamp,
      equity: equity,
      pnl: trade.pnl
    };
  });
  
  return {
    current: equity,
    peak: Math.max(...equityCurve.map(e => e.equity), equity),
    curve: equityCurve
  };
}

/**
 * Get watchdog status
 */
function getWatchdog() {
  const state = loadState();
  
  return {
    enabled: true,
    halted: false,
    lastCheck: state?.lastWatchdogCheck || null,
    issues: [],
    timestamp: new Date().toISOString()
  };
}

/**
 * Get recent signals
 */
function getSignals(limit = 10) {
  const state = loadState();
  const signals = state?.signalHistory || [];
  return signals.slice(-limit).reverse();
}

/**
 * Get session performance
 */
function getSessionPerformance() {
  const state = loadState();
  const analytics = state?.analytics?.sessions || {};
  return analytics;
}

// API endpoint handlers. Keys match what the server passes:
// server.js builds the lookup key as '/' + req.params.endpoint
// (e.g. a request to /api/status looks up '/status').
const api = {
  '/status': getStatus,
  '/performance': getPerformance,
  '/trades': (req) => getTrades(req.query.limit || 20),
  '/equity': getEquity,
  '/watchdog': getWatchdog,
  '/signals': (req) => getSignals(req.query.limit || 10),
  '/sessions': getSessionPerformance
};

/**
 * Handle API request
 */
function handleRequest(endpoint, req = {}) {
  // Accept both '/status' and '/api/status' forms.
  const key = endpoint.replace(/^\/api/, '');
  const handler = api[key];
  if (handler) {
    return handler(req);
  }
  return { error: 'Endpoint not found' };
}

module.exports = {
  handleRequest,
  getStatus,
  getPerformance,
  getTrades,
  getEquity,
  getWatchdog,
  getSignals,
  getSessionPerformance
};
