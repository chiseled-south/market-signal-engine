/**
 * market-signal-engine - Main Export
 * 
 * Reusable EMA crossover trading signal engine
 * 
 * Usage:
 *   const { generateSignal } = require('market-signal-engine');
 *   const signal = generateSignal(context, config);
 */

// Load environment variables
require('dotenv').config();

// Core signal engine
const signalEngine = require('./core/signalEngine');
const riskManager = require('./core/riskManager');
const cooldownManager = require('./core/cooldownManager');
const analyticsEngine = require('./core/analyticsEngine');
const sessionFilter = require('./core/sessionFilter');

// State management
const persistence = require('./state/persistence');

// Infrastructure
const watchdog = require('./watchdog/infraWatchdog');

// Reports
const dailyReport = require('./reports/dailyReport');
const weeklyReport = require('./reports/weeklyReport');

// Alert adapters
const whatsappAlerts = require('./alerts/whatsapp');
const telegramAlerts = require('./alerts/telegram');
const discordAlerts = require('./alerts/discord');

// Load configuration
let config = {};
try {
  config = require('./config/defaultConfig.json');
} catch (e) {
  console.log('[SignalEngine] Using default config');
}

// Override config with environment variables
function loadEnvConfig() {
  const envConfig = {};
  
  // Alert provider
  if (process.env.ALERT_PROVIDER) {
    envConfig.alerts = {
      provider: process.env.ALERT_PROVIDER,
      telegram: {
        botToken: process.env.TELEGRAM_BOT_TOKEN,
        chatId: process.env.TELEGRAM_CHAT_ID
      },
      discord: {
        webhookUrl: process.env.DISCORD_WEBHOOK_URL
      },
      whatsapp: {
        phoneNumber: process.env.WHATSAPP_PHONE_NUMBER
      }
    };
  }
  
  // Broker
  if (process.env.BROKER_ENABLED === 'true') {
    envConfig.broker = {
      enabled: true,
      provider: process.env.BROKER_PROVIDER,
      apiKey: process.env.BROKER_API_KEY,
      accountId: process.env.BROKER_ACCOUNT_ID
    };
  }
  
  // Dashboard
  if (process.env.DASHBOARD_PORT) {
    envConfig.dashboard = {
      port: parseInt(process.env.DASHBOARD_PORT)
    };
  }
  
  // Persistence
  if (process.env.STATE_FILE) {
    envConfig.persistence = {
      stateFile: process.env.STATE_FILE
    };
  }
  
  return envConfig;
}

// Merge env config with file config
const mergedConfig = { ...config, ...loadEnvConfig() };

/**
 * Create configured signal engine instance
 */
function createEngine(config = {}) {
  const finalConfig = { ...mergedConfig, ...config };
  
  return {
    config: finalConfig,
    signalEngine: {
      generateSignal: (ctx) => signalEngine.generateSignal(ctx, finalConfig),
      validateSignal: signalEngine.validateSignal,
      calculatePositionSize: (balance, sig) => riskManager.calculatePositionSize(finalConfig, balance, sig)
    },
    risk: {
      validateTradeRisk: (sig, balance, exposure) => riskManager.validateTradeRisk(finalConfig, sig, balance, exposure),
      checkDailyRiskLimits: (trades, balance) => riskManager.checkDailyRiskLimits(trades, balance),
      checkDrawdownHalt: (peak, current) => riskManager.checkDrawdownHalt(peak, current),
      calculateRR: riskManager.calculateRR
    },
    cooldown: {
      create: () => new cooldownManager.CooldownManager(finalConfig.filters)
    },
    analytics: {
      create: (initialEquity) => new analyticsEngine.AnalyticsEngine(initialEquity)
    },
    persistence: {
      create: (options) => new persistence.PersistenceManager({ ...finalConfig.persistence, ...options })
    },
    watchdog: {
      create: (opts) => new watchdog.InfraWatchdog({ ...finalConfig.watchdog, ...opts })
    }
  };
}

/**
 * Send alert via configured provider
 */
async function sendAlert(signal, alertConfig = {}) {
  const cfg = { 
    ...mergedConfig.alerts, 
    ...alertConfig 
  };
  
  switch (cfg.provider) {
    case 'telegram':
      return telegramAlerts.sendAlert(signal, { alerts: cfg });
    case 'discord':
      return discordAlerts.sendAlert(signal, { alerts: cfg });
    case 'whatsapp':
      return whatsappAlerts.sendAlert(signal, { alerts: cfg });
    default:
      console.log('[SignalEngine] Alert provider not configured');
      return { sent: false, reason: 'PROVIDER_NOT_SET' };
  }
}

// Export all modules
module.exports = {
  // Core
  generateSignal: signalEngine.generateSignal,
  validateSignal: signalEngine.validateSignal,
  calculatePositionSize: signalEngine.calculatePositionSize,
  calculateEMA: signalEngine.calculateEMA,
  calculateATR: signalEngine.calculateATR,
  getSessionWeight: signalEngine.getSessionWeight,
  
  // Risk
  validateTradeRisk: riskManager.validateTradeRisk,
  checkDailyRiskLimits: riskManager.checkDailyRiskLimits,
  checkDrawdownHalt: riskManager.checkDrawdownHalt,
  calculateRR: riskManager.calculateRR,
  meetsMinimumRR: riskManager.meetsMinimumRR,
  
  // Cooldown
  CooldownManager: cooldownManager.CooldownManager,
  createCooldownManager: cooldownManager.createCooldownManager,
  
  // Analytics
  AnalyticsEngine: analyticsEngine.AnalyticsEngine,
  createAnalyticsEngine: analyticsEngine.createAnalyticsEngine,
  
  // Sessions
  getCurrentSession: sessionFilter.getCurrentSession,
  isSessionActive: sessionFilter.isSessionActive,
  getSessionWeight: sessionFilter.getSessionWeight,
  filterBySession: sessionFilter.filterBySession,
  
  // State
  PersistenceManager: persistence.PersistenceManager,
  createPersistenceManager: persistence.createPersistenceManager,
  
  // Watchdog
  InfraWatchdog: watchdog.InfraWatchdog,
  createInfraWatchdog: watchdog.createInfraWatchdog,
  
  // Alerts
  sendAlert,
  sendTelegramAlert: telegramAlerts.sendAlert,
  sendDiscordAlert: discordAlerts.sendAlert,
  sendWhatsAppAlert: whatsappAlerts.sendAlert,
  
  // Reports
  generateDailyReport: dailyReport.generateDailyReport,
  generateWeeklyReport: weeklyReport.generateWeeklyReport,
  
  // Factory
  createEngine,
  
  // Config
  config: mergedConfig,
  DEFAULT_CONFIG: require('./config/defaultConfig.json'),
  loadEnvConfig
};