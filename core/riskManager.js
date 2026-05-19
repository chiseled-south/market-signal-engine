/**
 * riskManager.js - Risk management logic
 * 
 * Manages position sizing, risk limits, and exposure controls
 */

const DEFAULT_RISK_PERCENT = 0.5; // 0.5% of account per trade
const MAX_DAILY_RISK = 2.0; // 2% max daily risk
const MAX_DRAWDOWN = 5.0; // 5% max drawdown before halt

/**
 * Calculate position size
 */
function calculatePositionSize(config, accountBalance, signal) {
  const riskPercent = config.risk?.riskPercent || DEFAULT_RISK_PERCENT;
  const riskAmount = accountBalance * (riskPercent / 100);
  
  if (signal.stopLoss && signal.entry) {
    const slDistance = Math.abs(signal.entry - signal.stopLoss);
    if (slDistance > 0) {
      return Math.floor(riskAmount / slDistance);
    }
  }
  
  if (signal.atr) {
    const atrDistance = signal.atr * (config.risk?.atrMultiplier || 1.5);
    return Math.floor(riskAmount / atrDistance);
  }
  
  return null;
}

/**
 * Check daily risk limits
 */
function checkDailyRiskLimits(trades, accountBalance) {
  const today = new Date().toDateString();
  const todayTrades = trades.filter(t => 
    new Date(t.timestamp).toDateString() === today
  );
  
  const totalRisked = todayTrades.reduce((sum, t) => sum + (t.risked || 0), 0);
  const riskUsedPercent = (totalRisked / accountBalance) * 100;
  
  return {
    allowed: riskUsedPercent < MAX_DAILY_RISK,
    riskUsedPercent,
    remainingPercent: MAX_DAILY_RISK - riskUsedPercent,
    tradesToday: todayTrades.length
  };
}

/**
 * Check drawdown halt
 */
function checkDrawdownHalt(peakEquity, currentEquity) {
  const drawdown = ((peakEquity - currentEquity) / peakEquity) * 100;
  
  return {
    halted: drawdown >= MAX_DRAWDOWN,
    drawdownPercent: drawdown.toFixed(2),
    canTrade: drawdown < MAX_DRAWDOWN
  };
}

/**
 * Validate trade risk
 */
function validateTradeRisk(config, signal, accountBalance, existingExposure = 0) {
  const errors = [];
  
  // Check position size
  const positionSize = calculatePositionSize(config, accountBalance, signal);
  if (!positionSize || positionSize < 1) {
    errors.push('Position size too small');
  }
  
  // Check max exposure
  const maxExposure = config.risk?.maxExposure || 2; // 2x default
  if (existingExposure >= maxExposure) {
    errors.push('Maximum exposure reached');
  }
  
  // Check stop loss exists
  if (!signal.stopLoss) {
    errors.push('No stop loss defined');
  }
  
  // Check risk percent
  const riskPercent = config.risk?.riskPercent || DEFAULT_RISK_PERCENT;
  if (riskPercent > MAX_DAILY_RISK) {
    errors.push('Risk percent exceeds limit');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    positionSize
  };
}

/**
 * Calculate risk-reward ratio
 */
function calculateRR(signal) {
  if (!signal.entry || !signal.stopLoss || !signal.takeProfit) {
    return null;
  }
  
  const risk = Math.abs(signal.entry - signal.stopLoss);
  const reward = Math.abs(signal.takeProfit - signal.entry);
  
  if (risk <= 0) return null;
  
  return parseFloat((reward / risk).toFixed(2));
}

/**
 * Check minimum RR threshold
 */
function meetsMinimumRR(config, signal) {
  const minRR = config.risk?.minRR || 1.5;
  const rr = calculateRR(signal);
  
  if (!rr) return false;
  
  return rr >= minRR;
}

module.exports = {
  calculatePositionSize,
  checkDailyRiskLimits,
  checkDrawdownHalt,
  validateTradeRisk,
  calculateRR,
  meetsMinimumRR,
  DEFAULT_RISK_PERCENT,
  MAX_DAILY_RISK,
  MAX_DRAWDOWN
};