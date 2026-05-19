/**
 * examples/liveForwardTest.js - Live forward testing example
 * 
 * Demonstrates complete forward testing workflow:
 * - Fetch candles
 * - Generate signals
 * - Simulate execution
 * - Persist state
 * - Send alerts
 * - Update analytics
 * 
 * NOTE: Requires a data provider (mock shown here)
 */

const {
  generateSignal,
  validateSignal,
  calculatePositionSize
} = require('../core/signalEngine');

const {
  checkDailyRiskLimits,
  checkDrawdownHalt,
  validateTradeRisk
} = require('../core/riskManager');

const { CooldownManager } = require('../core/cooldownManager');

const { AnalyticsEngine } = require('../core/analyticsEngine');

const { PersistenceManager } = require('../state/persistence');

const { InfraWatchdog } = require('../watchdog/infraWatchdog');

const { sendAlert } = require('../alerts/telegram');

const fs = require('fs');

// Load config
const configPath = require('path').resolve(__dirname, '../config/defaultConfig.json');
const config = JSON.parse(
  fs.readFileSync(configPath, 'utf8')
);

// Initialize components
const persistence = new PersistenceManager({
  stateFile: config.persistence.stateFile
});

const analytics = new AnalyticsEngine(
  persistence.getAccountBalance()
);

const cooldown = new CooldownManager({
  cooldownBars: config.filters.cooldownBars
});

const watchdog = new InfraWatchdog({
  staleThreshold: config.watchdog.staleThreshold,
  maxDrift: config.watchdog.maxDrift
});

/**
 * Fetch candles (mock - replace with real data provider)
 */
async function fetchCandles(market, timeframe = 15) {
  // Mock data - replace with real API call
  const now = Math.floor(Date.now() / 1000);
  const candles = [];
  
  for (let i = 250; i >= 0; i--) {
    const base = 16500 + Math.random() * 100;
    candles.push({
      time: now - (i * timeframe * 60),
      open: base,
      high: base + Math.random() * 20,
      low: base - Math.random() * 20,
      close: base + Math.random() * 40 - 20
    });
  }
  
  return candles;
}

/**
 * Simulate trade execution
 */
function simulateExecution(signal, accountBalance) {
  const positionSize = calculatePositionSize(config, accountBalance, signal);
  
  if (!positionSize) return null;
  
  // Simulate SL or TP hit (50/50 for demo)
  const won = Math.random() > 0.5;
  const rr = won ? 2 : -1;
  const pnl = rr * (accountBalance * config.risk.riskPercent / 100);
  
  return {
    id: `trade_${Date.now()}`,
    market: signal.market,
    direction: signal.direction,
    entry: signal.entry,
    stopLoss: signal.stopLoss,
    takeProfit: signal.takeProfit,
    positionSize,
    risked: accountBalance * config.risk.riskPercent / 100,
    pnl,
    session: 'ny',
    confidence: signal.confidence,
    timestamp: Date.now()
  };
}

/**
 * Main forward test loop
 */
async function runForwardTest(cycles = 10) {
  console.log('[ForwardTest] Starting forward test...');
  
  // Load persisted state
  await persistence.load();
  
  // Load analytics state if exists
  const savedState = persistence.getState();
  if (savedState.analytics) {
    analytics.loadState(savedState.analytics);
  }
  if (savedState.cooldownManager) {
    cooldown.loadState(savedState.cooldownManager);
  }
  
  console.log('[ForwardTest] Initial balance:', persistence.getAccountBalance());
  
  for (let i = 0; i < cycles; i++) {
    console.log(`\n[ForwardTest] Cycle ${i + 1}/${cycles}`);
    
    // Fetch data
    const candles = await fetchCandles(config.market);
    const context = { candles, timestamp: Date.now() };
    
    // Infrastructure check
    const healthCheck = watchdog.check(candles[candles.length - 1], null, persistence);
    if (!healthCheck.healthy) {
      console.log('[ForwardTest] Health check failed:', healthCheck.issues);
      break;
    }
    
    // Generate signal
    const signal = generateSignal(context, config);
    
    if (!signal) {
      console.log('[ForwardTest] No signal generated');
      continue;
    }
    
    console.log('[ForwardTest] Signal:', signal.type, signal.direction, signal.confidence + '%');
    
    // Validate
    const validation = validateSignal(signal);
    if (!validation.valid) {
      console.log('[ForwardTest] Invalid signal:', validation.reason);
      continue;
    }
    
    // Cooldown check
    if (cooldown.isInCooldown(signal.direction)) {
      console.log('[ForwardTest] Signal in cooldown');
      continue;
    }
    
    // Risk checks
    const dailyCheck = checkDailyRiskLimits(
      analytics.state.tradeHistory || [],
      persistence.getAccountBalance()
    );
    if (!dailyCheck.allowed) {
      console.log('[ForwardTest] Daily risk limit reached');
      continue;
    }
    
    const ddCheck = checkDrawdownHalt(
      analytics.state.peakEquity || persistence.getAccountBalance(),
      persistence.getAccountBalance()
    );
    if (!ddCheck.canTrade) {
      console.log('[ForwardTest] Drawdown halt triggered');
      break;
    }
    
    // Execute trade
    const trade = simulateExecution(signal, persistence.getAccountBalance());
    
    if (trade) {
      console.log('[ForwardTest] Trade executed:', trade.pnl > 0 ? 'WIN' : 'LOSS', trade.pnl);
      
      // Record trade
      analytics.recordTrade(trade);
      persistence.addTrade(trade);
      cooldown.recordSignal(signal);
      
      // Send alert
      await sendAlert(signal, config);
    }
    
    // Save state
    await persistence.save({
      analytics: analytics.getState(),
      cooldownManager: cooldown.getState()
    });
    
    console.log('[ForwardTest] Balance:', persistence.getAccountBalance().toFixed(2));
  }
  
  // Final report
  console.log('\n[ForwardTest] Final Report:');
  console.log(analytics.getReport());
}

// Run if called directly
if (require.main === module) {
  runForwardTest(5).catch(console.error);
}

module.exports = {
  runForwardTest,
  fetchCandles,
  simulateExecution
};