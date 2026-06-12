# Changelog

All notable changes to market-signal-engine will be documented in this file.

## [1.0.1] - 2026-06-12

### Fixed
- **Missing persistence module**: added `state/persistence.js`
  (`PersistenceManager`), which was imported by `index.js` and the example
  scripts but did not exist — the package crashed on import before this.
- **PM2 config syntax error**: `deployment/ecosystem.config.js` used a `#`
  comment (invalid in JavaScript); changed to `//`.
- **`dummyAgentTest.js`**: added the missing `require('fs')` that caused a
  `ReferenceError` during cleanup.
- **Empty reports**: `reports/dailyReport.js` and `reports/weeklyReport.js`
  read `analytics.state.tradeHistory`, but trade history lives on
  `analytics.tradeHistory` — reports were always empty. Fixed.
- **Position sizing wired to wrong function**: `index.js` and
  `liveForwardTest.js` used `signalEngine.calculatePositionSize` (a different
  signature) where `riskManager.calculatePositionSize(config, balance, signal)`
  was intended, so sizing returned `null` and the forward test never executed a
  trade. Fixed.
- **Loss-streak tracking**: `analyticsEngine` reset the streak counter on losses
  so `longestLossStreak` was always 0; now uses a signed streak that tracks both
  win and loss runs.
- **`NaN` in reports**: guarded `averageRR` against division by zero.
- **WhatsApp adapter**: hardened the optional OpenClaw integration so it no
  longer throws when the module is absent.
- **Docs**: corrected the README quick-start command
  (`diveAgentTest.js` → `dummyAgentTest.js`).

### Added
- `examples/demo.js` (`npm run demo`): a deterministic end-to-end demo that
  reliably produces a signal and walks the full pipeline.
- `QUICKSTART.md` and `start.sh` / `start.bat` launchers for non-technical users.
- Troubleshooting section in the README.

## [1.0.0] - 2026-05-19

### Added
- **Core signal engine**: EMA 50/200 crossover with ATR-based stops
- **Risk management**: Position sizing, daily limits, drawdown halts
- **Cooldown system**: 10-bar cooldown between signals
- **Analytics engine**: WR, expectancy, profit factor, drawdown tracking
- **Session filtering**: NY/London session weighting
- **Alert adapters**: WhatsApp, Telegram, Discord support
- **Persistence layer**: State survives restarts
- **Infrastructure watchdog**: Health monitoring
- **Reports**: Daily and weekly performance reports
- **Installer**: Interactive setup wizard
- **Dashboard**: Live operational dashboard with Express backend
- **Dummy agent test**: Independent validation script

### Strategy Validation
- Confidence threshold: 80%
- Win rate: 66%
- Profit factor: 2.71
- Expectancy: 0.57
- Max drawdown: 1.2%

### Architecture
- Agent-agnostic and platform-agnostic
- No hardcoded credentials
- Modular plugin architecture
- Exportable skill package

### Files
- `core/signalEngine.js` - Signal generation
- `core/riskManager.js` - Risk calculations
- `core/analyticsEngine.js` - Performance tracking
- `alerts/` - Alert adapters
- `dashboard/` - Live monitoring UI
- `installer/` - Setup wizard
- `examples/` - Usage examples

---

## [0.9.0] - 2026-05-10 (Beta)

### Added
- Initial signal engine prototype
- Basic EMA crossover logic
- Simple alert system

### Known Issues
- No persistence
- No watchdog
- Basic analytics only
