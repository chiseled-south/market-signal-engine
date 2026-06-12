/**
 * sessionFilter.js - Trading session filtering
 * 
 * Controls which trading sessions are active based on configuration
 */

// Session definitions in UTC hours
const SESSIONS = {
  ny: { start: 13.5, end: 21 },        // 13:30 - 21:00 UTC
  london: { start: 7, end: 11 },     // 07:00 - 11:00 UTC
  sydney: { start: 22, end: 24 },   // 22:00 - 00:00 UTC
  tokyo: { start: 0, end: 6 }       // 00:00 - 06:00 UTC
};

/**
 * Get current session name
 */
function getCurrentSession(timestamp = Date.now()) {
  const hour = new Date(timestamp).getUTCHours() + new Date(timestamp).getUTCMinutes() / 60;
  
  // NY
  if (hour >= 13.5 && hour < 21) return 'ny';
  // London
  if (hour >= 7 && hour < 11) return 'london';
  // Tokyo
  if (hour >= 0 && hour < 6) return 'tokyo';
  // Sydney
  if (hour >= 22 || hour < 0) return 'sydney';
  
  return 'off-hours';
}

/**
 * Check if session is active
 */
function isSessionActive(session, config = {}) {
  if (!config.sessions) return true;
  
  const sessionConfig = config.sessions[session] ?? true;
  return sessionConfig !== false;
}

/**
 * Get weight for current session
 */
function getSessionWeight(timestamp = Date.now(), config = {}) {
  const session = getCurrentSession(timestamp);
  const weights = {
    ny: 0.9,
    london: 0.7,
    sydney: 0.3,
    tokyo: 0.4,
    'off-hours': 0.2
  };
  
  const weight = weights[session] || 0.3;
  const active = isSessionActive(session, config);
  
  return active ? weight : 0;
}

/**
 * Filter signals by session
 */
function filterBySession(signal, config) {
  if (!signal || !config.sessions) return signal;
  
  const weight = getSessionWeight(signal.timestamp, config);
  
  if (weight === 0) {
    return {
      ...signal,
      filtered: true,
      filterReason: 'SESSION_INACTIVE'
    };
  }
  
  return signal;
}

/**
 * Get active sessions list
 */
function getActiveSessions(config = {}) {
  return Object.keys(SESSIONS).filter(session => 
    isSessionActive(session, config)
  );
}

module.exports = {
  getCurrentSession,
  isSessionActive,
  getSessionWeight,
  filterBySession,
  getActiveSessions,
  SESSIONS
};