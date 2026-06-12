/**
 * alerts/discord.js - Discord alert adapter
 * 
 * Sends trade signals via Discord Webhook
 */

/**
 * Format signal as Discord embed
 */
function formatEmbed(signal) {
  const rr = signal.takeProfit && signal.stopLoss 
    ? Math.abs(signal.takeProfit - signal.entry) / Math.abs(signal.stopLoss - signal.entry)
    : 'N/A';
  
  const isLong = signal.direction === 'LONG';
  const color = isLong ? 0x00FF00 : 0xFF0000;
  
  return {
    embeds: [{
      title: `${isLong ? '🟢' : '🔴'} ${signal.direction} SIGNAL`,
      color: color,
      fields: [
        { name: 'Entry', value: signal.entry?.toFixed(1) || 'N/A', inline: true },
        { name: 'Stop Loss', value: signal.stopLoss?.toFixed(1) || 'N/A', inline: true },
        { name: 'Take Profit', value: signal.takeProfit?.toFixed(1) || 'N/A', inline: true },
        { name: 'Confidence', value: `${signal.confidence}%`, inline: true },
        { name: 'Risk:Reward', value: `${typeof rr === 'number' ? rr.toFixed(1) : rr}:1`, inline: true },
        { name: 'Market', value: signal.market || 'FOREX', inline: true }
      ],
      footer: { text: new Date(signal.timestamp).toUTCString() },
      timestamp: new Date().toISOString()
    }]
  };
}

/**
 * Send alert via Discord webhook
 */
async function sendAlert(signal, config) {
  if (!signal || signal.type !== 'SIGNAL') {
    throw new Error('Invalid signal object');
  }
  
  const webhookUrl = config.alerts?.discord?.webhookUrl;
  
  if (!webhookUrl) {
    const payload = formatEmbed(signal);
    console.log('[Discord Alert] (not sent - not configured)');
    console.log('[Discord Payload]', JSON.stringify(payload, null, 2));
    return {
      sent: false,
      reason: 'DISCORD_NOT_CONFIGURED',
      instructions: 'Configure alerts.discord.webhookUrl in config'
    };
  }
  
  try {
    const payload = formatEmbed(signal);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return { sent: true };
  } catch (error) {
    return { sent: false, error: error.message };
  }
}

/**
 * Send rejection notice
 */
async function sendRejection(signal, config) {
  const webhookUrl = config.alerts?.discord?.webhookUrl;
  
  const payload = {
    embeds: [{
      title: '⏭️ Signal Rejected',
      color: 0x808080,
      description: signal.reason
    }]
  };
  
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.log('[Discord Error]', e.message);
    }
  }
  
  return { sent: true };
}

/**
 * Send trade notification
 */
async function sendTradeNotification(trade, config) {
  const webhookUrl = config.alerts?.discord?.webhookUrl;
  
  const pnl = trade.pnl > 0 ? `+${trade.pnl}` : trade.pnl;
  const color = trade.pnl > 0 ? 0x00FF00 : 0xFF0000;
  
  const payload = {
    embeds: [{
      title: trade.action,
      color: color,
      description: `P&L: ${pnl}`,
      timestamp: new Date().toISOString()
    }]
  };
  
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.log('[Discord Error]', e.message);
    }
  }
  
  return { sent: true };
}

/**
 * Send status update
 */
async function sendStatus(status, config) {
  const webhookUrl = config.alerts?.discord?.webhookUrl;
  
  const payload = {
    embeds: [{
      title: '📊 Engine Status',
      color: 0x0000FF,
      description: status,
      timestamp: new Date().toISOString()
    }]
  };
  
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.log('[Discord Error]', e.message);
    }
  }
  
  return { sent: true };
}

module.exports = {
  sendAlert,
  sendRejection,
  sendTradeNotification,
  sendStatus,
  formatEmbed
};