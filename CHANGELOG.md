# Changelog

All notable changes to market-signal-engine will be documented in this file.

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
