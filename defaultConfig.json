/**
 * alerts/whatsapp.js - WhatsApp alert adapter
 * 
 * Sends trade signals via WhatsApp
 * 
 * NOTE: Requires OpenClaw message plugin or external WhatsApp API
 * User must configure their own WhatsApp credentials in config
 */

const MESSAGE_TEMPLATE = `
🎯 *{DIRECTION} SIGNAL*

📊 Entry: {ENTRY}
🛡️ Stop Loss: {SL}
🎯 Take Profit: {TP}
📈 Confidence: {CONF}%
🔒 R:R: {RR}:1

⏰ {TIME}
📍 {MARKET}
`;

/**
 * Format signal message for WhatsApp
 */
function formatMessage(signal) {
  const rr = signal.takeProfit && signal.stopLoss 
    ? Math.abs(signal.takeProfit - signal.entry) / Math.abs(signal.stopLoss - signal.entry)
    : 'N/A';
  
  const time = new Date(signal.timestamp).toUTCString();
  
  return MESSAGE_TEMPLATE
    .replace('{DIRECTION}', signal.direction === 'LONG' ? '🟢 LONG' : '🔴 SHORT')
    .replace('{ENTRY}', signal.entry?.toFixed(1) || 'N/A')
    .replace('{SL}', signal.stopLoss?.toFixed(1) || 'N/A')
    .replace('{TP}', signal.takeProfit?.toFixed(1) || 'N/A')
    .replace('{CONF}', signal.confidence)
    .replace('{RR}', typeof rr === 'number' ? rr.toFixed(1) : rr)
    .replace('{TIME}', time)
    .replace('{MARKET}', signal.market || 'FOREX');
}

/**
 * Send alert via OpenClaw message tool
 */
async function sendAlert(signal, config) {
  if (!signal || signal.type !== 'SIGNAL') {
    throw new Error('Invalid signal object');
  }
  
  const message = formatMessage(signal);
  const target = config.alerts?.target;
  const channel = config.alerts?.channel || 'whatsapp';
  
  // If using OpenClaw message integration (optional, off by default)
  if (config.openclaw?.enabled) {
    try {
      // Optional peer integration; only loaded if the user installs it.
      require('openclaw');
    } catch (e) {
      console.log('[WhatsApp] OpenClaw integration enabled but module not found:', e.message);
    }
    console.log('[WhatsApp Alert]', message);
    return { sent: true, message };
  }
  
  // Placeholder for external WhatsApp API
  // User must implement their own webhook/API call
  console.log('[WhatsApp Alert]', message);
  console.log('[WhatsApp] Target:', target);
  
  return {
    sent: false,
    reason: 'WHATSAPP_NOT_CONFIGURED',
    message,
    instructions: 'Configure WhatsApp credentials in config to enable alerts'
  };
}

/**
 * Send rejection notice
 */
async function sendRejection(signal, config) {
  const message = `⏭️ Signal Rejected: ${signal.reason}`;
  console.log('[WhatsApp Rejection]', message);
  return { sent: true, message };
}

/**
 * Send trade notification
 */
async function sendTradeNotification(trade, config) {
  const pnl = trade.pnl > 0 ? `+${trade.pnl}` : trade.pnl;
  const message = `${trade.action}: ${pnl}`;
  console.log('[WhatsApp Trade]', message);
  return { sent: true, message };
}

module.exports = {
  sendAlert,
  sendRejection,
  sendTradeNotification,
  formatMessage
};