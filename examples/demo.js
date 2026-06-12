/**
 * examples/demo.js - Deterministic end-to-end demo
 *
 * Unlike the other examples (which use random data and therefore rarely
 * produce a crossover), this demo builds a deterministic downtrend that
 * reverses into an uptrend so the 50/200 EMA crossover actually fires.
 * It then walks the full pipeline so you can SEE the engine working:
 *
 *   crossover -> signal -> validation -> position size -> risk/RR
 *            -> analytics -> alert formatting -> performance report
 *
 * Run:  node examples/demo.js   (or)   npm run demo
 *
 * Nothing here talks to the network. Alert "sending" just prints the
 * formatted message because no bot token / webhook is configured.
 */

const {
  generateSignal,
  validateSignal,
  calculatePositionSize,
  calculateRR,
  AnalyticsEngine,
  CooldownManager,
  PersistenceManager
} = require('../index');

const telegram = require('../alerts/telegram');

function line(t = '') { console.log(t); }
function rule() { console.log('-'.repeat(52)); }

// --- 1. Build deterministic candle data with a real EMA crossover ---
const now = Math.floor(Date.now() / 1000);
function candle(price, i) {
  return {
    time: now - i * 900,            // 15-minute bars
    open: price - 3,
    high: price + 8,
    low: price - 8,
    close: price
  };
}

const candles = [];
let price = 17000;
let idx = 0;
// 220 bars of downtrend...
for (let i = 0; i < 220; i++) { price -= 6; candles.push(candle(price, idx++)); }
// ...then a sharp recovery that drives the 50 EMA up through the 200 EMA.
for (let i = 0; i < 46; i++) { price += 22; candles.push(candle(price, idx++)); }

// Timestamp set to NY open (13:30 UTC) so the session weighting is active.
const timestamp = Date.UTC(2026, 0, 5, 13, 30);

// Demo config. confidenceThreshold is intentionally lower than the
// "frozen" default of 80 so the (correctly computed) crossover signal
// passes the filter and you can see a full SIGNAL object.
const config = {
  market: 'US100',
  emaShort: 50,
  emaLong: 200,
  atrPeriod: 14,
  atrMultiplier: 1.5,
  confidenceThreshold: 45,
  risk: { riskPercent: 0.5, atrMultiplier: 1.5, minRR: 1.5 },
  sessions: { nyOpen: true, nySession: true, nyClose: true }
};

line('\n========================================');
line('  market-signal-engine — Live Demo');
line('========================================\n');

// --- 2. Generate the signal ---
line('Step 1: Generate signal from candle data');
rule();
const signal = generateSignal({ candles, timestamp }, config);

if (!signal || signal.type !== 'SIGNAL') {
  line('No tradeable signal: ' + (signal ? signal.reason : 'no crossover'));
  process.exit(0);
}
line(JSON.stringify(signal, null, 2));

// --- 3. Validate ---
line('\nStep 2: Validate signal');
rule();
const validation = validateSignal(signal);
line('Valid: ' + validation.valid);

// --- 4. Risk / sizing ---
line('\nStep 3: Position sizing & risk:reward');
rule();
const accountBalance = 10000;
const size = calculatePositionSize(config, accountBalance, signal);
const rr = calculateRR(signal);
line('Account balance: $' + accountBalance.toLocaleString());
line('Position size:   ' + size + ' units');
line('Risk:Reward:     ' + rr + ':1');

// --- 5. Cooldown + analytics + persistence ---
line('\nStep 4: Record trade through analytics & persistence');
rule();
const cooldown = new CooldownManager({ cooldownBars: config.filters?.cooldownBars || 10 });
const analytics = new AnalyticsEngine(accountBalance);
const persistence = new PersistenceManager({ stateFile: './state/demo-state.json', autoSave: false });

cooldown.recordSignal(signal);

// Simulate the trade resolving as a win at the take-profit.
const trade = {
  id: 'demo_' + Date.now(),
  market: signal.market,
  direction: signal.direction,
  entry: signal.entry,
  pnl: Math.round((accountBalance * config.risk.riskPercent / 100) * (rr || 2)),
  risked: Math.round(accountBalance * config.risk.riskPercent / 100),
  confidence: signal.confidence,
  session: 'ny',
  timestamp
};
analytics.recordTrade(trade);
persistence.addTrade(trade);

line('Trade recorded: ' + trade.direction + ' ' + trade.market +
     '  P&L $' + trade.pnl + '  (risked $' + trade.risked + ')');
line('Cooldown active for same direction: ' + cooldown.isInCooldown(signal.direction));

// --- 6. Alert formatting (no network; prints the message) ---
line('\nStep 5: Alert formatting (Telegram example, not actually sent)');
rule();
line(telegram.formatMessage(signal).trim());

// --- 7. Report ---
line('\nStep 6: Performance report');
rule();
line(JSON.stringify(analytics.getReport(), null, 2));

line('\n✓ Demo complete — the engine generated, validated, sized,');
line('  recorded, alerted on, and reported a trade end-to-end.\n');

process.exit(0);
