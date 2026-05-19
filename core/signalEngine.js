/**
 * signalEngine.js - Core signal generation logic
 * 
 * EMA crossover strategy with ATR risk management
 * 
 * Exports: generateSignal(context, config)
 */

const DEFAULT_CONFIDENCE_THRESHOLD = 80;
const DEFAULT_COOLDOWN_BARS = 10;
const DEFAULT_EMA_SHORT = 50;
const DEFAULT_EMA_LONG = 200;
const DEFAULT_ATR_PERIOD = 14;
const DEFAULT_ATR_MULTIPLIER = 1.5;

/**
 * Calculate Exponential Moving Average
 */
function calculateEMA(prices, period) {
  if (prices.length < period) return null;
  
  const k = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((sum, p) => sum + p, 0) / period;
  
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  
  return ema;
}

/**
 * Calculate Average True Range
 */
function calculateATR(candles, period = DEFAULT_ATR_PERIOD) {
  if (candles.length < period + 1) return null;
  
  const trValues = [];
  for (let i = 1; i < candles.length; i++) {
    const high = candles[i].high;
    const low = candles[i].low;
    const prevClose = candles[i - 1].close;
    
    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trValues.push(tr);
  }
  
  if (trValues.length < period) return null;
  
  let atr = trValues.slice(0, period).reduce((sum, v) => sum + v, 0) / period;
  for (let i = period; i < trValues.length; i++) {
    atr = (atr * (period - 1) + trValues[i]) / period;
  }
  
  return atr;
}

/**
 * Calculate displacement (candle distance from EMA)
 */
function calculateDisplacement(candle, ema) {
  return (candle.close - ema) / ema * 100;
}

/**
 * Get session weighting
 */
function getSessionWeight(timestamp, config) {
  const hour = new Date(timestamp).getUTCHours();
  
  // NY Session: 13:30 - 21:00 UTC
  const sessions = config.sessions || {};
  
  let weight = 0.3; // Default low weight
  
  // NY Open (13:30 - 14:30 UTC)
  if (hour >= 13 && hour < 14 && sessions.nyOpen !== false) {
    weight = 1.0;
  }
  // NY Regular (14:30 - 16:00 UTC)
  else if (hour >= 14 && hour < 16 && sessions.nySession !== false) {
    weight = 0.8;
  }
  // NY Close (16:00 - 21:00 UTC)
  else if (hour >= 16 && hour < 21 && sessions.nyClose !== false) {
    weight = 0.9;
  }
  // London overlap (07:00 - 11:00 UTC)
  else if (hour >= 7 && hour < 11 && sessions.londonSession !== false) {
    weight = 0.7;
  }
  
  return weight;
}

/**
 * Calculate signal confidence based on multiple factors
 */
function calculateConfidence(candle, emaShort, emaLong, atr, config) {
  let confidence = 0;
  const factors = [];
  
  // Factor 1: EMA crossover strength (0-30 points)
  const emaDistance = Math.abs(emaShort - emaLong) / emaLong * 100;
  if (emaDistance > 0.1) {
    confidence += Math.min(30, emaDistance * 100);
    factors.push(`EMA distance: ${emaDistance.toFixed(3)}%`);
  }
  
  // Factor 2: Displacement strength (0-25 points)
  const displacement = calculateDisplacement(candle, emaShort);
  if (Math.abs(displacement) > 0.05) {
    confidence += Math.min(25, Math.abs(displacement) * 50);
    factors.push(`Displacement: ${displacement.toFixed(3)}%`);
  }
  
  // Factor 3: Session strength (0-20 points)
  const sessionWeight = getSessionWeight(candle.time * 1000, config);
  confidence += sessionWeight * 20;
  factors.push(`Session weight: ${sessionWeight}`);
  
  // Factor 4: Trend alignment (0-15 points)
  const shortAboveLong = emaShort > emaLong;
  const candleAboveEMA = candle.close > emaShort;
  if (shortAboveLong === candleAboveEMA) {
    confidence += 15;
    factors.push('Trend aligned');
  }
  
  // Factor 5: Volatility suitability (0-10 points)
  if (atr) {
    const volatilityFactor = Math.min(10, atr / candle.close * 1000);
    confidence += volatilityFactor;
    factors.push(`Volatility: ${volatilityFactor.toFixed(1)}`);
  }
  
  return {
    total: Math.min(100, Math.round(confidence)),
    factors
  };
}

/**
 * Generate trading signal from candle data
 * @param {Object} context - Market data context
 * @param {Object} config - Configuration object
 * @returns {Object} Signal object or null
 */
function generateSignal(context, config) {
  const {
    candles = [],
    timestamp = Date.now()
  } = context;
  
  const cfg = config || {};
  const emaShortPeriod = cfg.emaShort || DEFAULT_EMA_SHORT;
  const emaLongPeriod = cfg.emaLong || DEFAULT_EMA_LONG;
  const atrPeriod = cfg.atrPeriod || DEFAULT_ATR_PERIOD;
  const atrMultiplier = cfg.atrMultiplier || DEFAULT_ATR_MULTIPLIER;
  const confidenceThreshold = cfg.confidenceThreshold || DEFAULT_CONFIDENCE_THRESHOLD;
  
  if (candles.length < Math.max(emaLongPeriod, atrPeriod) + 5) {
    return null;
  }
  
  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  
  // Calculate EMAs
  const emaShort = calculateEMA(closes, emaShortPeriod);
  const emaLong = calculateEMA(closes, emaLongPeriod);
  
  if (!emaShort || !emaLong) {
    return null;
  }
  
  // Check for crossover
  const prevCloses = closes.slice(0, -1);
  const prevEmaShort = calculateEMA(prevCloses, emaShortPeriod);
  const prevEmaLong = calculateEMA(prevCloses, emaLongPeriod);
  
  if (!prevEmaShort || !prevEmaLong) {
    return null;
  }
  
  const currentCross = emaShort > emaLong;
  const prevCross = prevEmaShort > prevEmaLong;
  
  // No crossover - no signal
  if (currentCross === prevCross) {
    return null;
  }
  
  const direction = currentCross ? 'LONG' : 'SHORT';
  
  // Calculate ATR and risk levels
  const atr = calculateATR(candles, atrPeriod);
  const currentCandle = candles[candles.length - 1];
  
  // Calculate confidence
  const confidenceResult = calculateConfidence(currentCandle, emaShort, emaLong, atr, cfg);
  
  // Check confidence threshold
  if (confidenceResult.total < confidenceThreshold) {
    return {
      type: 'REJECTED',
      reason: 'BELOW_CONFIDENCE_THRESHOLD',
      direction,
      confidence: confidenceResult.total,
      threshold: confidenceThreshold,
      factors: confidenceResult.factors
    };
  }
  
  // Calculate stop loss and take profit
  let stopLoss = null;
  let takeProfit = null;
  
  if (atr) {
    if (direction === 'LONG') {
      stopLoss = currentCandle.close - (atr * atrMultiplier);
      takeProfit = currentCandle.close + (atr * atrMultiplier * 2);
    } else {
      stopLoss = currentCandle.close + (atr * atrMultiplier);
      takeProfit = currentCandle.close - (atr * atrMultiplier * 2);
    }
  }
  
  // Build signal object
  const signal = {
    type: 'SIGNAL',
    direction,
    entry: currentCandle.close,
    stopLoss,
    takeProfit,
    confidence: confidenceResult.total,
    factors: confidenceResult.factors,
    timestamp: timestamp,
    candleTime: currentCandle.time,
    emaShort,
    emaLong,
    atr: atr ? parseFloat(atr.toFixed(5)) : null,
    market: cfg.market || 'UNKNOWN',
    sessionWeight: getSessionWeight(timestamp, cfg)
  };
  
  return signal;
}

/**
 * Validate signal structure
 */
function validateSignal(signal) {
  if (!signal || signal.type !== 'SIGNAL') {
    return { valid: false, reason: 'INVALID_SIGNAL_TYPE' };
  }
  
  if (!signal.direction || !['LONG', 'SHORT'].includes(signal.direction)) {
    return { valid: false, reason: 'INVALID_DIRECTION' };
  }
  
  if (typeof signal.confidence !== 'number' || signal.confidence < 0) {
    return { valid: false, reason: 'INVALID_CONFIDENCE' };
  }
  
  return { valid: true };
}

/**
 * Calculate position size based on risk parameters
 */
function calculatePositionSize(accountBalance, riskPercent, stopLoss, entry, atr = null) {
  const riskAmount = accountBalance * (riskPercent / 100);
  
  if (stopLoss && entry) {
    const slDistance = Math.abs(entry - stopLoss);
    return Math.floor(riskAmount / slDistance);
  }
  
  if (atr) {
    return Math.floor(riskAmount / atr);
  }
  
  return null;
}

module.exports = {
  generateSignal,
  validateSignal,
  calculatePositionSize,
  calculateEMA,
  calculateATR,
  calculateDisplacement,
  getSessionWeight,
  calculateConfidence,
  DEFAULT_CONFIDENCE_THRESHOLD,
  DEFAULT_COOLDOWN_BARS,
  DEFAULT_EMA_SHORT,
  DEFAULT_EMA_LONG,
  DEFAULT_ATR_PERIOD,
  DEFAULT_ATR_MULTIPLIER
};
