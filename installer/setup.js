/**
 * installer/setup.js - Interactive setup wizard
 * 
 * Prompts user for configuration and initializes the trading engine
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const CONFIG_TEMPLATE = {
  market: 'US100',
  strategy: {
    emaShort: 50,
    emaLong: 200,
    atrPeriod: 14,
    atrMultiplier: 1.5
  },
  risk: {
    riskPercent: 0.5,
    atrMultiplier: 1.5,
    maxExposure: 2,
    minRR: 1.5,
    maxDailyRisk: 2,
    maxDrawdown: 5
  },
  filters: {
    confidenceThreshold: 80,
    cooldownBars: 10
  },
  sessions: {
    nyOpen: true,
    nySession: true,
    nyClose: true,
    londonSession: true
  },
  alerts: {
    provider: null,
    telegram: {
      botToken: null,
      chatId: null
    },
    discord: {
      webhookUrl: null
    },
    whatsapp: {
      phoneNumber: null
    }
  },
  persistence: {
    stateFile: './state/state.json',
    autoSave: true,
    backupEnabled: true
  },
  watchdog: {
    enabled: true,
    staleThreshold: 300000,
    maxDrift: 60000
  },
  broker: {
    enabled: false,
    provider: null,
    apiKey: null
  }
};

const STATE_TEMPLATE = {
  version: '1.0.0',
  lastUpdated: null,
  accountBalance: 10000,
  activeTrades: [],
  tradeHistory: [],
  analytics: null,
  cooldownManager: null
};

function createInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
}

function question(rl, text) {
  return new Promise((resolve) => {
    rl.question(text, resolve);
  });
}

function header(text) {
  console.log('\n' + '='.repeat(50));
  console.log('  ' + text);
  console.log('='.repeat(50));
}

function step(number, text) {
  console.log('\n▶ Step ' + number + ': ' + text);
}

function success(text) {
  console.log('  ✓ ' + text);
}

function info(text) {
  console.log('  ℹ ' + text);
}

function error(text) {
  console.log('  ✗ ' + text);
}

async function setup() {
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   market-signal-engine Setup Wizard              ║');
  console.log('╚═══════════════════════════════════════════════════╝');

  const rl = createInterface();
  const config = { ...CONFIG_TEMPLATE };
  const configDir = path.join(__dirname, '..', 'config');
  const stateDir = path.join(__dirname, '..', 'state');
  const rootDir = path.join(__dirname, '..');

  try {
    // Welcome
    console.log('\nThis wizard will guide you through setting up your trading engine.');
    console.log('Press Ctrl+C at any time to exit.\n');

    // Check dependencies
    step(0, 'Checking dependencies...');
    try {
      require('dotenv');
      require('express');
      success('Dependencies OK');
    } catch (e) {
      info('Installing dependencies...');
      require('child_process').execSync('npm install', { cwd: rootDir, stdio: 'inherit' });
      success('Dependencies installed');
    }

    // Step 1: Market selection
    step(1, 'Market Selection');
    const market = await question('  Enter market to trade (default: US100): ');
    config.market = market.trim() || 'US100';
    success('Market: ' + config.market);

    // Step 2: Risk percentage
    step(2, 'Risk Configuration');
    const risk = await question('  Risk per trade % (default: 0.5): ');
    config.risk.riskPercent = parseFloat(risk) || 0.5;
    success('Risk: ' + config.risk.riskPercent + '%');

    const minRR = await question('  Minimum risk:reward ratio (default: 1.5): ');
    config.risk.minRR = parseFloat(minRR) || 1.5;
    success('Min R:R: ' + config.risk.minRR);

    // Step 3: Confidence threshold
    step(3, 'Signal Filters');
    const confidence = await question('  Confidence threshold % (default: 80): ');
    config.filters.confidenceThreshold = parseInt(confidence) || 80;
    success('Confidence: ' + config.filters.confidenceThreshold + '%');

    const cooldown = await question('  Cooldown bars (default: 10): ');
    config.filters.cooldownBars = parseInt(cooldown) || 10;
    success('Cooldown: ' + config.filters.cooldownBars + ' bars');

    // Step 4: Sessions
    step(4, 'Trading Sessions');
    const nySessions = await question('  Enable NY sessions? (yes/no, default: yes): ');
    const useNYSessions = nySessions.trim().toLowerCase() !== 'no';
    config.sessions.nyOpen = useNYSessions;
    config.sessions.nySession = useNYSessions;
    config.sessions.nyClose = useNYSessions;
    success('NY sessions: ' + (useNYSessions ? 'enabled' : 'disabled'));

    const londonSessions = await question('  Enable London sessions? (yes/no, default: yes): ');
    config.sessions.londonSession = londonSessions.trim().toLowerCase() !== 'no';
    success('London sessions: ' + (config.sessions.londonSession ? 'enabled' : 'disabled'));

    // Step 5: Alert provider
    step(5, 'Alert Configuration');
    console.log('\n  Available providers:');
    console.log('    • telegram - Send alerts to Telegram');
    console.log('    • discord  - Send alerts to Discord');
    console.log('    • whatsapp - Send alerts to WhatsApp');
    console.log('    • none     - Disable alerts');

    const alertProvider = await question('\n  Select alert provider: ');
    config.alerts.provider = alertProvider.trim().toLowerCase() || null;

    if (config.alerts.provider === 'telegram') {
      const botToken = await question('  Telegram Bot Token: ');
      const chatId = await question('  Telegram Chat ID: ');
      config.alerts.telegram = {
        botToken: botToken.trim(),
        chatId: chatId.trim()
      };
      success('Telegram configured');
    } else if (config.alerts.provider === 'discord') {
      const webhookUrl = await question('  Discord Webhook URL: ');
      config.alerts.discord = {
        webhookUrl: webhookUrl.trim()
      };
      success('Discord configured');
    } else if (config.alerts.provider === 'whatsapp') {
      const phoneNumber = await question('  WhatsApp Phone Number: ');
      config.alerts.whatsapp = {
        phoneNumber: phoneNumber.trim()
      };
      success('WhatsApp configured');
    } else {
      config.alerts.provider = null;
      info('Alerts disabled');
    }

    // Step 6: Broker (optional)
    step(6, 'Broker Configuration (Optional)');
    const useBroker = await question('  Enable auto-execution? (yes/no, default: no): ');
    if (useBroker.trim().toLowerCase() === 'yes') {
      config.broker.enabled = true;
      const provider = await question('  Broker provider (icmarkets/oanda): ');
      const apiKey = await question('  API Key: ');
      config.broker.provider = provider.trim();
      config.broker.apiKey = apiKey.trim();
      success('Broker configured: ' + config.broker.provider);
    } else {
      info('Auto-execution disabled');
    }

    // Step 7: Initial balance
    step(7, 'Account Setup');
    const balance = await question('  Initial account balance (default: 10000): ');
    STATE_TEMPLATE.accountBalance = parseFloat(balance) || 10000;
    success('Balance: $' + STATE_TEMPLATE.accountBalance.toLocaleString());

    // Save configuration
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }
    fs.writeFileSync(
      path.join(configDir, 'defaultConfig.json'),
      JSON.stringify(config, null, 2)
    );
    success('Configuration saved');

    // Initialize state
    if (!fs.existsSync(stateDir)) {
      fs.mkdirSync(stateDir, { recursive: true });
    }
    STATE_TEMPLATE.lastUpdated = new Date().toISOString();
    fs.writeFileSync(
      path.join(stateDir, 'state.json'),
      JSON.stringify(STATE_TEMPLATE, null, 2)
    );
    success('State initialized');

    // Summary
    header('Setup Complete');
    console.log('\n  Configuration Summary:');
    console.log('  ────────────────────');
    console.log('    Market:      ' + config.market);
    console.log('    Risk:        ' + config.risk.riskPercent + '%');
    console.log('    Confidence:   ' + config.filters.confidenceThreshold + '%');
    console.log('    Cooldown:     ' + config.filters.cooldownBars + ' bars');
    console.log('    Alerts:       ' + (config.alerts.provider || 'none'));
    console.log('    Broker:       ' + (config.broker.enabled ? config.broker.provider : 'disabled'));
    console.log('    Balance:      $' + STATE_TEMPLATE.accountBalance.toLocaleString());

    console.log('\n  Next Steps:');
    console.log('  ────────────────────');
    console.log('    1. node examples/liveForwardTest.js  (test signals)');
    console.log('    2. node dashboard/server.js         (open dashboard)');
    console.log('    3. npm run forward-test            (start forward testing)\n');

  } catch (error) {
    console.error('\n✗ Setup failed:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Run if called directly
if (require.main === module) {
  setup();
}

module.exports = { setup, CONFIG_TEMPLATE, STATE_TEMPLATE };