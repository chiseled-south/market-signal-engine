/**
 * state/persistence.js - State persistence manager
 *
 * Handles loading and saving engine state (account balance, trade history,
 * analytics, cooldown state) to a JSON file on disk.
 *
 * This module was referenced throughout the project (index.js, the examples,
 * and the watchdog) but was missing, which caused the package to crash on
 * import with "Cannot find module './state/persistence'". It is implemented
 * here with the full API the rest of the codebase expects.
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_STATE_FILE = path.join(__dirname, 'state.json');

/**
 * Default state shape. Mirrors the STATE_TEMPLATE used by installer/setup.js
 * and the fields read by dashboard/api.js.
 */
function defaultState() {
  return {
    version: '1.0.0',
    lastUpdated: null,
    accountBalance: 10000,
    activeTrades: [],
    tradeHistory: [],
    signalHistory: [],
    analytics: null,
    cooldownManager: null
  };
}

class PersistenceManager {
  constructor(options = {}) {
    this.stateFile = options.stateFile || DEFAULT_STATE_FILE;
    this.autoSave = options.autoSave !== false;
    this.backupEnabled = options.backupEnabled === true;
    // Start with a sane in-memory default so the manager is usable even
    // before load() is called (dummyAgentTest.js relies on this).
    this.state = defaultState();
  }

  /**
   * Ensure the directory for the state file exists.
   */
  ensureDir() {
    const dir = path.dirname(path.resolve(this.stateFile));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  /**
   * Load state from disk. If the file does not exist, a fresh default
   * state is created and persisted. Returns the loaded state.
   */
  async load() {
    try {
      if (fs.existsSync(this.stateFile)) {
        const raw = fs.readFileSync(this.stateFile, 'utf8');
        const parsed = JSON.parse(raw);
        // Merge onto defaults so missing keys are always present.
        this.state = { ...defaultState(), ...parsed };
      } else {
        this.state = defaultState();
        await this.save();
      }
    } catch (e) {
      console.error('[Persistence] Load failed, using default state:', e.message);
      this.state = defaultState();
    }
    return this.state;
  }

  /**
   * Save state to disk. Accepts an optional partial object whose top-level
   * keys are merged into the current state before writing.
   */
  async save(partial = {}) {
    try {
      this.ensureDir();
      this.state = { ...this.state, ...partial };
      this.state.lastUpdated = new Date().toISOString();

      if (this.backupEnabled && fs.existsSync(this.stateFile)) {
        try {
          fs.copyFileSync(this.stateFile, this.stateFile + '.bak');
        } catch (_) {
          /* backup is best-effort */
        }
      }

      fs.writeFileSync(this.stateFile, JSON.stringify(this.state, null, 2));
      return { saved: true, stateFile: this.stateFile };
    } catch (e) {
      console.error('[Persistence] Save failed:', e.message);
      return { saved: false, error: e.message };
    }
  }

  /**
   * Return the full in-memory state object.
   */
  getState() {
    return this.state;
  }

  getAccountBalance() {
    return this.state.accountBalance;
  }

  setAccountBalance(balance) {
    this.state.accountBalance = balance;
    if (this.autoSave) {
      // Fire-and-forget; persistence to disk should not block callers.
      this.save().catch(() => {});
    }
    return this.state.accountBalance;
  }

  /**
   * Append a completed trade to history and update the running balance.
   */
  addTrade(trade) {
    if (!Array.isArray(this.state.tradeHistory)) {
      this.state.tradeHistory = [];
    }
    this.state.tradeHistory.push(trade);

    if (typeof trade.pnl === 'number') {
      this.state.accountBalance += trade.pnl;
    }

    if (this.autoSave) {
      this.save().catch(() => {});
    }
    return this.state.tradeHistory.length;
  }

  getTradeHistory() {
    return this.state.tradeHistory || [];
  }

  addSignal(signal) {
    if (!Array.isArray(this.state.signalHistory)) {
      this.state.signalHistory = [];
    }
    this.state.signalHistory.push(signal);
    // Keep only the last 200 signals.
    if (this.state.signalHistory.length > 200) {
      this.state.signalHistory = this.state.signalHistory.slice(-200);
    }
    return this.state.signalHistory.length;
  }

  /**
   * Validate the integrity of the current state. Used by the watchdog.
   */
  verifyIntegrity() {
    const issues = [];

    if (!this.state || typeof this.state !== 'object') {
      issues.push('STATE_MISSING');
      return { valid: false, issues };
    }
    if (typeof this.state.accountBalance !== 'number' || isNaN(this.state.accountBalance)) {
      issues.push('INVALID_BALANCE');
    }
    if (!Array.isArray(this.state.tradeHistory)) {
      issues.push('INVALID_TRADE_HISTORY');
    }
    if (this.state.accountBalance < 0) {
      issues.push('NEGATIVE_BALANCE');
    }

    return { valid: issues.length === 0, issues };
  }

  /**
   * Reset state back to defaults (optionally keeping the balance).
   */
  reset(keepBalance = true) {
    const balance = this.state.accountBalance;
    this.state = defaultState();
    if (keepBalance) {
      this.state.accountBalance = balance;
    }
    return this.state;
  }
}

/**
 * Factory function.
 */
function createPersistenceManager(options) {
  return new PersistenceManager(options);
}

module.exports = {
  PersistenceManager,
  createPersistenceManager,
  defaultState
};
