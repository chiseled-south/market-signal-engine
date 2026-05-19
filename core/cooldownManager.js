/**
 * cooldownManager.js - Cooldown management for signal filtering
 * 
 * Prevents over-trading by enforcing cooldown periods between signals
 */

/**
 * CooldownManager class
 */
class CooldownManager {
  constructor(config = {}) {
    this.cooldownBars = config.cooldownBars || 10;
    this.lastSignalTime = null;
    this.lastDirection = null;
    this.signalHistory = [];
  }
  
  /**
   * Check if signal is in cooldown
   */
  isInCooldown(direction) {
    if (!this.lastSignalTime) return false;
    
    // Same direction cooldown
    if (direction === this.lastDirection) {
      return true;
    }
    
    return false;
  }
  
  /**
   * Check bars since last signal
   */
  barsSinceLastSignal(currentBarTime) {
    if (!this.lastSignalTime) return 0;
    
    return Math.floor(currentBarTime / 900000) - Math.floor(this.lastSignalTime / 900000);
  }
  
  /**
   * Record signal for cooldown tracking
   */
  recordSignal(signal) {
    this.lastSignalTime = signal.timestamp;
    this.lastDirection = signal.direction;
    
    this.signalHistory.push({
      time: signal.timestamp,
      direction: signal.direction,
      confidence: signal.confidence,
      market: signal.market
    });
    
    // Keep only last 100 signals
    if (this.signalHistory.length > 100) {
      this.signalHistory.shift();
    }
  }
  
  /**
   * Clear cooldown state
   */
  clear() {
    this.lastSignalTime = null;
    this.lastDirection = null;
  }
  
  /**
   * Get cooldown status
   */
  getStatus() {
    return {
      cooldownBars: this.cooldownBars,
      lastSignalTime: this.lastSignalTime,
      lastDirection: this.lastDirection,
      signalCount: this.signalHistory.length
    };
  }
  
  /**
   * Load state from persisted data
   */
  loadState(state) {
    if (state.lastSignalTime) {
      this.lastSignalTime = state.lastSignalTime;
      this.lastDirection = state.lastDirection;
    }
    if (state.signalHistory) {
      this.signalHistory = state.signalHistory;
    }
    if (state.cooldownBars) {
      this.cooldownBars = state.cooldownBars;
    }
  }
  
  /**
   * Get state for persistence
   */
  getState() {
    return {
      lastSignalTime: this.lastSignalTime,
      lastDirection: this.lastDirection,
      signalHistory: this.signalHistory.slice(-100),
      cooldownBars: this.cooldownBars
    };
  }
  
  /**
   * Validate against cooldown rules
   */
  validateSignal(signal, currentBarIndex) {
    const validation = {
      allowed: true,
      reason: null,
      remainingBars: 0
    };
    
    // Check bar countdown
    const barsSince = currentBarIndex - (this.lastSignalTime ? currentBarIndex : 0);
    const remaining = this.cooldownBars - barsSince;
    
    if (remaining > 0) {
      validation.allowed = false;
      validation.reason = 'COOLDOWN_ACTIVE';
      validation.remainingBars = remaining;
      return validation;
    }
    
    // Check opposite direction requirement
    if (signal.direction === this.lastDirection) {
      validation.allowed = false;
      validation.reason = 'SAME_DIRECTION_COOLDOWN';
      return validation;
    }
    
    return validation;
  }
}

/**
 * Factory function to create CooldownManager
 */
function createCooldownManager(config) {
  return new CooldownManager(config);
}

module.exports = {
  CooldownManager,
  createCooldownManager
};