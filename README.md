# market-signal-engine

A production-grade, modular EMA crossover trading signal engine with ATR risk management.

> **New here / not technical?** Read **[QUICKSTART.md](QUICKSTART.md)** — it gets
> you running with a double-click and no coding. To see a signal immediately,
> run `npm run demo`.

## Overview

market-signal-engine is a platform-agnostic trading package that generates trade signals based on:

- **50/200 EMA crossover** - Primary entry signal
- **ATR-based stops** - Dynamic risk management
- **Confidence scoring** - 80%+ threshold filter
- **Session weighting** - NY/London session optimization
- **Cooldown management** - 10-bar minimum between trades

## Quick Start

```bash
# Install
npm install

# Interactive setup
node installer/setup.js

# Test
node examples/dummyAgentTest.js

# Run dashboard
node dashboard/server.js
```

## Installation

### Prerequisites

- Node.js 14+
- npm

### Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run setup wizard**
   ```bash
   node installer/setup.js
   ```

3. **Configure alerts** (optional)
   ```bash
   cp .env.example .env
   nano .env
   ```

4. **Start dashboard**
   ```bash
   node dashboard/server.js
   ```

## Configuration

### Environment Variables

Copy `.env.example` to `.env`:

| Variable | Description |
|----------|-------------|
| `ALERT_PROVIDER` | telegram, discord, whatsapp, or none |
| `TELEGRAM_BOT_TOKEN` | Your Telegram bot token |
| `TELEGRAM_CHAT_ID` | Your Telegram chat ID |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL |
| `BROKER_ENABLED` | true/false for auto-execution |
| `DASHBOARD_PORT` | Dashboard port (default: 3000) |

### Configuration File

Edit `config/defaultConfig.json`:

```json
{
  "market": "US100",
  "risk": {
    "riskPercent": 0.5,
    "minRR": 1.5
  },
  "filters": {
    "confidenceThreshold": 80,
    "cooldownBars": 10
  }
}
```

## User Profiles

Pre-configured profiles in `profiles/`:

- **conservative.json** - Low risk, 90% confidence, 0.3% risk
- **forward_test.json** - Standard forward testing config
- **aggressive.json** - Higher risk, 75% confidence

Load a profile:

```javascript
const profile = require('./profiles/forward_test.json');
const signal = generateSignal(context, profile);
```

## Dashboard

Launch the operational dashboard:

```bash
node dashboard/server.js
```

Then open http://localhost:3000

**Dashboard Features:**
- Live equity & performance metrics
- Active trade panel
- Cooldown timer
- Win rate & expectancy
- Drawdown tracking
- Session analytics
- Recent signals
- Infrastructure health

## Docker Deployment

### Quick Start

```bash
cd deployment
cp .env.example .env
docker-compose up -d
```

### Custom Build

```bash
docker build -t market-signal-engine:latest ..
```

## VPS Deployment

See [deployment/DEPLOY.md](deployment/DEPLOY.md) for full VPS setup with PM2, Nginx, and SSL.

### Quick Deploy

```bash
# Upload
scp -r market-signal-engine user@vps:/opt/

# Install
ssh user@vps
cd /opt/market-signal-engine
npm install

# Configure
cp .env.example .env

# Start
pm2 start deployment/ecosystem.config.js
```

## Architecture

```
market-signal-engine/
├── core/                    # Signal generation
│   ├── signalEngine.js     # EMA/ATR logic (frozen)
│   ├── riskManager.js      # Position sizing
│   ├── cooldownManager.js  # Bar cooldown
│   └── analyticsEngine.js  # Performance tracking
├── alerts/                  # Alert adapters
├── config/                 # Configuration
├── state/                  # Persistence
├── watchdog/               # Health monitoring
├── reports/                # Analytics reports
├── dashboard/              # Live dashboard
├── installer/              # Setup wizard
├── profiles/               # User profiles
├── deployment/             # Docker & VPS configs
└── examples/               # Usage examples
```

## Strategy Metadata

```
Strategy: Session Weighted Momentum
Version: 1.0.0 (Frozen)
Markets: US100
Timeframe: 5m
Risk: Conservative
Win Rate: 66%
Profit Factor: 2.71
Expectancy: 0.57
Max Drawdown: 1.2%
```

## API Reference

### Core Functions

| Function | Description |
|----------|-------------|
| `generateSignal(context, config)` | Generate trade signal |
| `validateSignal(signal)` | Validate signal |
| `checkDailyRiskLimits()` | Check daily risk |
| `checkDrawdownHalt()` | Check drawdown |

### Classes

| Class | Description |
|-------|-------------|
| `AnalyticsEngine` | Track WR, expectancy, PF |
| `PersistenceManager` | State persistence |
| `InfraWatchdog` | Health monitoring |

## Alerts

### Telegram

1. Create bot via @BotFather
2. Get chat ID from @userinfobot
3. Configure:
   ```json
   "alerts": {
     "provider": "telegram",
     "telegram": { "botToken": "...", "chatId": "..." }
   }
   ```

### Discord

1. Create webhook in channel settings
2. Configure:
   ```json
   "alerts": {
     "provider": "discord",
     "discord": { "webhookUrl": "..." }
   }
   ```

## Watchdog

The infrastructure watchdog monitors:
- Stale candles (>5 min)
- API failures
- Duplicate signals
- Timing drift
- Persistence integrity

If failures exceed thresholds, trading halts automatically.

## Persistence

State persists to `state/state.json`:
- Account balance
- Trade history
- Active trades
- Analytics data
- Cooldown state

## Version History

See CHANGELOG.md for version history.

## Independence

✅ Agent-agnostic  
✅ Platform-agnostic  
✅ No Bertha dependencies  
✅ No hardcoded credentials  

## License

MIT

## Troubleshooting

**`node: command not found`** — Node.js isn't installed or isn't on your PATH.
Install the LTS build from https://nodejs.org/ and restart your terminal.

**`Cannot find module 'express'` (or 'dotenv')** — Dependencies aren't installed
yet. Run `npm install` in the project folder (the `start.sh` / `start.bat`
launchers do this automatically on first run).

**Port 3000 already in use** — Something else is using the port. Start on a
different one, e.g. `PORT=3100 npm start` (Mac/Linux) or
`set PORT=3100 && npm start` (Windows).

**Dashboard shows all zeros / "--"** — That's expected before any trades exist.
Run `npm run setup` to create initial state, or `npm run forward-test` to
generate simulated activity, then refresh.

**"No signal generated" from the examples** — This is normal. A 50/200 EMA
crossover only fires the moment the fast EMA crosses the slow one, which random
sample data rarely does. Run `npm run demo` for a deterministic example that
always produces a signal.

**Alerts not sending** — Alerts only send when configured. Copy `.env.example`
to `.env` and fill in your Telegram bot token / chat ID or Discord webhook URL.
Without configuration, alerts are printed to the console instead of sent.
