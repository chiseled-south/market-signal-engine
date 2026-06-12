/**
 * alerts/telegram.js - Telegram alert adapter
 * 
 * Sends trade signals via Telegram Bot API
 */

const MESSAGE_TEMPLATE = `
🎯 <b>{DIRECTION} SIGNAL</b>

📊 Entry: <code>{ENTRY}</code>
🛡️ Stop Loss: <code>{SL}</code>
🎯 Take Profit: <code>{TP}</code>
📈 Confidence: <b>{CONF}%</b>
🔒 R:R: <b>{RR}:1</b>

⏰ {TIME}
📍 {MARKET}
`;

/**
 * Format signal message for Telegram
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
 * Send alert via Telegram
 * 
 * @param {Object} signal - Signal object
 * @param {Object} config - Configuration with telegram bot token and chat ID
 * @returns {Promise<Object>} Result
 */
async function sendAlert(signal, config) {
  if (!signal || signal.type !== 'SIGNAL') {
    throw new Error('Invalid signal object');
  }
  
  const message = formatMessage(signal);
  const botToken = config.alerts?.telegram?.botToken;
  const chatId = config.alerts?.telegram?.chatId;
  
  if (!botToken || !chatId) {
    console.log('[Telegram Alert]', message);
    return {
      sent: false,
      reason: 'TELEGRAM_NOT_CONFIGURED',
      message,
      instructions: 'Configure telegram.botToken and telegram.chatId in config'
    };
  }
  
  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML'
      })
    });
    
    const result = await response.json();
    
    if (!result.ok) {
      throw new Error(result.description);
    }
    
    return { sent: true, messageId: result.result.message_id };
  } catch (error) {
    return { sent: false, error: error.message };
  }
}

/**
 * Send rejection notice
 */
async function sendRejection(signal, config) {
  const message = `⏭️ Signal Rejected: ${signal.reason}`;
  
  const botToken = config.alerts?.telegram?.botToken;
  const chatId = config.alerts?.telegram?.chatId;
  
  if (botToken && chatId) {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      });
    } catch (e) {
      console.log('[Telegram Error]', e.message);
    }
  }
  
  return { sent: true, message };
}

/**
 * Send trade notification
 */
async function sendTradeNotification(trade, config) {
  const pnl = trade.pnl > 0 ? `+${trade.pnl}` : trade.pnl;
  const message = `${trade.action}: ${pnl}`;
  
  const botToken = config.alerts?.telegram?.botToken;
  const chatId = config.alerts?.telegram?.chatId;
  
  if (botToken && chatId) {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      });
    } catch (e) {
      console.log('[Telegram Error]', e.message);
    }
  }
  
  return { sent: true, message };
}

module.exports = {
  sendAlert,
  sendRejection,
  sendTradeNotification,
  formatMessage
};