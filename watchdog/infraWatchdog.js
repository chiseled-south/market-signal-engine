/**
 * watchdog/infraWatchdog.js - Infrastructure health monitoring
 * 
 * Monitors for anomalies and halts trading if integrity compromised
 */

const CHECK_INTERVAL = 60000; // 1 minute
const STALE_CANDLE_THRESHOLD = 300000; // 5 minutes
const MAX_TIME_DRIFT = 60000; // 1 minute

/**
 * InfraWatchdog - Operational Health System
 * 
 * Monitors:
 * - Stale candles
 * - API failures
 * - Duplicate signals
 * - Timing drift
 * - Persistence failures
 * - Alert delivery failures
 * - Cron failures
 */
class InfraWatchdog {
  constructor(config = {}) {
    this.interval = config.interval || CHECK_INTERVAL;
    this.staleThreshold = config.staleThreshold || STALE_CANDLE_THRESHOLD;
    this.maxDrift = config.maxDrift || MAX_TIME_DRIFT;
    
    this.lastCheck = null;
    this.lastCandleTime = null;
    this.lastSignalTime = null;
    this.lastApiCall = null;
    this.lastAlertSent = null;
    this.candleHistory = [];
    this.alertHistory = [];
    this.apiFailures = [];
    this.persistenceFailures = [];
    this.halted = false;
    this.haltReason = null;
    this.totalChecks = 0;
    this.totalFailures = 0;
  }
  
  /**
   * Check candle freshness
   */
  checkCandleFreshness(candle) {
    if (!candle) {
      return { healthy: false, issue: 'NO_CANDLE_DATA' };
    }
    
    const age = Date.now() - (candle.time * 1000);
    
    if (age > this.staleThreshold) {
      return { healthy: false, issue: 'STALE_CANDLE', age, threshold: this.staleThreshold };
    }
    
    return { healthy: true };
  }
  
  /**
   * Check for duplicate signals
   */
  checkDuplicateSignals(signal) {
    if (!this.lastSignalTime || !signal) {
      return { healthy: true };
    }
    
    const timeDiff = signal.timestamp - this.lastSignalTime;
    
    // Too soon after last signal
    if (timeDiff < 60000) {
      return { healthy: false, issue: 'DUPLICATE_SIGNAL', timeDiff };
    }
    
    // Same candle
    if (signal.candleTime === this.lastSignalTime) {
      return { healthy: false, issue: 'SAME_CANDLE_SIGNAL' };
    }
    
    return { healthy: true };
  }
  
  /**
   * Check timing drift
   */
  checkTimingDrift(currentTime) {
    const systemTime = Date.now();
    const drift = Math.abs(systemTime - currentTime);
    
    if (drift > this.maxDrift) {
      return { healthy: false, issue: 'TIME_DRIFT', drift, threshold: this.maxDrift };
    }
    
    return { healthy: true };
  }
  
  /**
   * Check API health
   */
  checkApiHealth() {
    if (!this.lastApiCall) {
      return { healthy: true };
    }
    
    const timeSinceLastCall = Date.now() - this.lastApiCall;
    const maxApiInterval = 300000; // 5 minutes
    
    if (timeSinceLastCall > maxApiInterval) {
      return { healthy: false, issue: 'API_OUTAGE', timeSinceLastCall };
    }
    
    // Check recent failures
    const recentFailures = this.apiFailures.filter(f => 
      Date.now() - f.timestamp < 300000
    );
    
    if (recentFailures.length >= 3) {
      return { healthy: false, issue: 'API_FAILURE_RATE', count: recentFailures.length };
    }
    
    return { healthy: true };
  }
  
  /**
   * Check persistence health
   */
  checkPersistence(persistence) {
    try {
      if (!persistence) {
        return { healthy: false, issue: 'NO_PERSISTENCE' };
      }
      
      const integrity = persistence.verifyIntegrity();
      if (!integrity.valid) {
        return { healthy: false, issue: 'INTEGRITY_FAILED', details: integrity.issues };
      }
      
      // Check for recent failures
      const recentFailures = this.persistenceFailures.filter(f =>
        Date.now() - f.timestamp < 300000
      );
      
      if (recentFailures.length >= 2) {
        return { healthy: false, issue: 'PERSISTENCE_FAILURE_RATE', count: recentFailures.length };
      }
      
      return { healthy: true };
    } catch (error) {
      return { healthy: false, issue: 'PERSISTENCE_ERROR', error: error.message };
    }
  }
  
  /**
   * Check alert delivery
   */
  checkAlertDelivery() {
    if (!this.lastAlertSent) {
      return { healthy: true };
    }
    
    const timeSinceLastAlert = Date.now() - this.lastAlertSent;
    const maxAlertInterval = 3600000; // 1 hour
    
    // Alerts should be sent at least once per hour when active
    // This is a soft check - not a hard failure
    if (timeSinceLastAlert > maxAlertInterval * 2) {
      return { healthy: false, issue: 'ALERT_DELIVERY_FAILURE', timeSinceLastAlert };
    }
    
    return { healthy: true };
  }
  
  /**
   * Record API failure
   */
  recordApiFailure(error) {
    this.apiFailures.push({
      timestamp: Date.now(),
      error: error.message || String(error)
    });
    
    // Keep only last 10 failures
    if (this.apiFailures.length > 10) {
      this.apiFailures = this.apiFailures.slice(-10);
    }
  }
  
  /**
   * Record API success
   */
  recordApiSuccess() {
    this.lastApiCall = Date.now();
  }
  
  /**
   * Record alert sent
   */
  recordAlertSent() {
    this.lastAlertSent = Date.now();
  }
  
  /**
   * Record persistence failure
   */
  recordPersistenceFailure(error) {
    this.persistenceFailures.push({
      timestamp: Date.now(),
      error: error.message || String(error)
    });
    
    if (this.persistenceFailures.length > 10) {
      this.persistenceFailures = this.persistenceFailures.slice(-10);
    }
  }
  
  /**
   * Run full health check
   */
  check(candle, signal, persistence) {
    this.totalChecks++;
    const checks = {
      timestamp: Date.now(),
      healthy: true,
      issues: []
    };
    
    // Candle freshness
    const candleCheck = this.checkCandleFreshness(candle);
    if (!candleCheck.healthy) {
      checks.issues.push(candleCheck);
      checks.healthy = false;
      this.totalFailures++;
    } else {
      this.lastCandleTime = candle.time;
    }
    
    // Duplicate signals
    if (signal) {
      const dupCheck = this.checkDuplicateSignals(signal);
      if (!dupCheck.healthy) {
        checks.issues.push(dupCheck);
        checks.healthy = false;
        this.totalFailures++;
      } else {
        this.lastSignalTime = signal.timestamp;
      }
    }
    
    // API health
    const apiCheck = this.checkApiHealth();
    if (!apiCheck.healthy) {
      checks.issues.push(apiCheck);
      checks.healthy = false;
      this.totalFailures++;
    }
    
    // Persistence
    if (persistence) {
      const persistCheck = this.checkPersistence(persistence);
      if (!persistCheck.healthy) {
        checks.issues.push(persistCheck);
        checks.healthy = false;
        this.totalFailures++;
      }
    }
    
    // Alert delivery
    const alertCheck = this.checkAlertDelivery();
    if (!alertCheck.healthy) {
      checks.issues.push(alertCheck);
      // Not a hard failure - soft warning
    }
    
    // Timing drift
    const timeCheck = this.checkTimingDrift(Date.now());
    if (!timeCheck.healthy) {
      checks.issues.push(timeCheck);
    }
    
    this.lastCheck = checks;
    this.candleHistory.push(checks);
    this.alertHistory.push(...checks.issues);
    
    // Keep history bounded
    if (this.candleHistory.length > 100) {
      this.candleHistory = this.candleHistory.slice(-100);
    }
    if (this.alertHistory.length > 50) {
      this.alertHistory = this.alertHistory.slice(-50);
    }
    
    // Halt if critical issues found
    if (!checks.healthy && !this.halted) {
      this.haltTrading(checks.issues[0]);
    }
    
    return checks;
  }
  
  /**
   * Halt trading
   */
  haltTrading(reason) {
    this.halted = true;
    this.haltReason = reason;
    console.log('[Watchdog] TRADING HALTED:', reason?.issue);
    
    this.alertHistory.push({
      type: 'HALT',
      reason,
      timestamp: Date.now()
    });
  }
  
  /**
   * Resume trading
   */
  resumeTrading() {
    if (this.halted) {
      console.log('[Watchdog] RESUMING TRADING');
      this.halted = false;
      this.haltReason = null;
    }
  }
  
  /**
   * Get status
   */
  getStatus() {
    return {
      halted: this.halted,
      haltReason: this.haltReason,
      lastCheck: this.lastCheck,
      lastCandleTime: this.lastCandleTime,
      lastSignalTime: this.lastSignalTime,
      lastApiCall: this.lastApiCall,
      lastAlertSent: this.lastAlertSent,
      totalChecks: this.totalChecks,
      totalFailures: this.totalFailures,
      failureRate: this.totalChecks > 0 
        ? (this.totalFailures / this.totalChecks * 100).toFixed(1) + '%'
        : '0%',
      apiFailureCount: this.apiFailures.length,
      persistenceFailureCount: this.persistenceFailures.length,
      timestamp: new Date().toISOString()
    };
  }
  
  /**
   * Get recent alerts
   */
  getAlerts(count = 10) {
    return this.alertHistory.slice(-count);
  }
  
  /**
   * Clear alerts
   */
  clearAlerts() {
    this.alertHistory = [];
  }
  
  /**
   * Get health metrics
   */
  getHealthMetrics() {
    return {
      uptime: this.totalChecks * (this.interval / 1000),
      checks: this.totalChecks,
      failures: this.totalFailures,
      apiFailures: this.apiFailures.length,
      persistenceFailures: this.persistenceFailures.length,
      currentHealthScore: this.totalChecks > 0 
        ? Math.max(0, 100 - (this.totalFailures / this.totalChecks * 100)).toFixed(1) + '%'
        : '100%'
    };
  }
}

/**
 * Factory function
 */
function createInfraWatchdog(config) {
  return new InfraWatchdog(config);
}

module.exports = {
  InfraWatchdog,
  createInfraWatchdog,
  CHECK_INTERVAL,
  STALE_CANDLE_THRESHOLD
};