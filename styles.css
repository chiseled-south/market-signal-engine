/**
 * analyticsEngine.js - Analytics and performance tracking
 * 
 * Tracks WR, expectancy, PF, drawdown, and other metrics
 */

const DEFAULT_ANALYTICS = {
  totalTrades: 0,
  winningTrades: 0,
  losingTrades: 0,
  totalPips: 0,
  totalRR: 0,
  longestWinStreak: 0,
  longestLossStreak: 0,
  currentStreak: 0,
  peakEquity: 0,
  currentEquity: 0,
  maxDrawdown: 0,
  sessions: {},
  confidenceBuckets: {
    '80-85': { wins: 0, trades: 0 },
    '85-90': { wins: 0, trades: 0 },
    '90-95': { wins: 0, trades: 0 },
    '95-100': { wins: 0, trades: 0 }
  }
};

/**
 * AnalyticsEngine class
 */
class AnalyticsEngine {
  constructor(initialEquity = 10000) {
    this.state = { ...DEFAULT_ANALYTICS };
    this.state.peakEquity = initialEquity;
    this.state.currentEquity = initialEquity;
    this.tradeHistory = [];
  }
  
  /**
   * Record completed trade
   */
  recordTrade(trade) {
    const isWin = trade.pnl > 0;
    const rr = trade.pnl / trade.risked;
    
    this.tradeHistory.push(trade);
    
    // Update totals
    this.state.totalTrades++;
    if (isWin) {
      this.state.winningTrades++;
      // Positive currentStreak = consecutive wins.
      this.state.currentStreak = this.state.currentStreak > 0
        ? this.state.currentStreak + 1
        : 1;
    } else {
      this.state.losingTrades++;
      // Negative currentStreak = consecutive losses.
      this.state.currentStreak = this.state.currentStreak < 0
        ? this.state.currentStreak - 1
        : -1;
    }

    // Update streaks (currentStreak is signed: >0 wins, <0 losses)
    this.state.longestWinStreak = Math.max(
      this.state.longestWinStreak,
      this.state.currentStreak > 0 ? this.state.currentStreak : 0
    );
    this.state.longestLossStreak = Math.max(
      this.state.longestLossStreak,
      this.state.currentStreak < 0 ? Math.abs(this.state.currentStreak) : 0
    );
    
    // Update pips/RR
    this.state.totalPips += (trade.pnl || 0);
    this.state.totalRR += rr;
    
    // Update equity
    this.state.currentEquity += trade.pnl;
    if (this.state.currentEquity > this.state.peakEquity) {
      this.state.peakEquity = this.state.currentEquity;
    }
    
    // Update drawdown
    const dd = ((this.state.peakEquity - this.state.currentEquity) / this.state.peakEquity) * 100;
    this.state.maxDrawdown = Math.max(this.state.maxDrawdown, dd);
    
    // Confidence bucket tracking
    this.updateConfidenceBucket(trade.confidence, isWin);
    
    // Session tracking
    if (trade.session) {
      this.updateSessionStats(trade.session, isWin, rr);
    }
  }
  
  /**
   * Update confidence bucket stats
   */
  updateConfidenceBucket(confidence, isWin) {
    let bucket = '80-85';
    if (confidence >= 95) bucket = '95-100';
    else if (confidence >= 90) bucket = '90-95';
    else if (confidence >= 85) bucket = '85-90';
    
    if (this.state.confidenceBuckets[bucket]) {
      this.state.confidenceBuckets[bucket].trades++;
      if (isWin) {
        this.state.confidenceBuckets[bucket].wins++;
      }
    }
  }
  
  /**
   * Update session stats
   */
  updateSessionStats(session, isWin, rr) {
    if (!this.state.sessions[session]) {
      this.state.sessions[session] = {
        trades: 0,
        wins: 0,
        totalRR: 0
      };
    }
    
    this.state.sessions[session].trades++;
    if (isWin) {
      this.state.sessions[session].wins++;
    }
    this.state.sessions[session].totalRR += rr;
  }
  
  /**
   * Get win rate
   */
  getWinRate() {
    if (this.state.totalTrades === 0) return 0;
    return (this.state.winningTrades / this.state.totalTrades) * 100;
  }
  
  /**
   * Get expectancy
   */
  getExpectancy() {
    if (this.state.totalTrades === 0) return 0;
    const avgRR = this.state.totalRR / this.state.totalTrades;
    const wr = this.getWinRate() / 100;
    return (wr * avgRR) - (1 - wr);
  }
  
  /**
   * Get profit factor
   */
  getProfitFactor() {
    const wins = this.tradeHistory.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0);
    const losses = Math.abs(this.tradeHistory.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0));
    return losses > 0 ? wins / losses : 0;
  }
  
  /**
   * Get performance report
   */
  getReport() {
    return {
      totalTrades: this.state.totalTrades,
      winRate: this.getWinRate().toFixed(1) + '%',
      expectancy: this.getExpectancy().toFixed(2),
      profitFactor: this.getProfitFactor().toFixed(2),
      maxDrawdown: this.state.maxDrawdown.toFixed(1) + '%',
      equity: this.state.currentEquity,
      peakEquity: this.state.peakEquity,
      longestWinStreak: this.state.longestWinStreak,
      longestLossStreak: this.state.longestLossStreak,
      averageRR: this.state.totalTrades > 0
        ? (this.state.totalRR / this.state.totalTrades).toFixed(2)
        : '0.00',
      confidencePerformance: this.state.confidenceBuckets,
      sessionPerformance: this.state.sessions
    };
  }
  
  /**
   * Load state from persistence
   */
  loadState(state) {
    if (state) {
      this.state = { ...DEFAULT_ANALYTICS, ...state };
      this.tradeHistory = state.tradeHistory || [];
    }
  }
  
  /**
   * Get state for persistence
   */
  getState() {
    return {
      ...this.state,
      tradeHistory: this.tradeHistory.slice(-500)
    };
  }
}

/**
 * Factory function
 */
function createAnalyticsEngine(initialEquity) {
  return new AnalyticsEngine(initialEquity);
}

module.exports = {
  AnalyticsEngine,
  createAnalyticsEngine,
  DEFAULT_ANALYTICS
};