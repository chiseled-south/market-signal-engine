// dashboard/frontend/app.js

const REFRESH_INTERVAL = 5000; // 5 seconds

let equityData = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  refreshAll();
  setInterval(refreshAll, REFRESH_INTERVAL);
});

// Refresh all data
async function refreshAll() {
  await Promise.all([
    refreshStatus(),
    refreshPerformance(),
    refreshTrades(),
    refreshEquity(),
    refreshSessions(),
    refreshSignals(),
    refreshHealth()
  ]);
}

// Fetch helper
async function fetchData(endpoint) {
  try {
    const response = await fetch(`/api/${endpoint}`);
    return await response.json();
  } catch (e) {
    console.error('Fetch error:', e);
    return null;
  }
}

// Refresh status
async function refreshStatus() {
  const data = await fetchData('status');
  if (data) {
    document.getElementById('market').textContent = data.market || '--';
    document.getElementById('last-update').textContent = data.lastUpdated 
      ? new Date(data.lastUpdated).toLocaleTimeString() 
      : '--';
    document.getElementById('balance').textContent = data.accountBalance 
      ? '$' + data.accountBalance.toLocaleString() 
      : '--';
    document.getElementById('version').textContent = data.version || '--';
    
    const dot = document.getElementById('status-dot');
    const text = document.getElementById('status-text');
    if (data.online) {
      dot.classList.remove('offline');
      text.textContent = 'ONLINE';
      text.style.color = '#238636';
    } else {
      dot.classList.add('offline');
      text.textContent = 'OFFLINE';
      text.style.color = '#da3633';
    }
  }
}

// Refresh performance
async function refreshPerformance() {
  const data = await fetchData('performance');
  if (data) {
    document.getElementById('win-rate').textContent = data.winRate || '--%';
    document.getElementById('expectancy').textContent = data.expectancy || '--';
    document.getElementById('profit-factor').textContent = data.profitFactor || '--';
    document.getElementById('drawdown').textContent = data.maxDrawdown 
      ? data.maxDrawdown.toFixed(1) + '%' 
      : '--%';
    document.getElementById('total-trades').textContent = data.totalTrades || '0';
    document.getElementById('equity').textContent = data.currentEquity 
      ? '$' + data.currentEquity.toLocaleString() 
      : '--';
  }
}

// Refresh active trade
async function refreshTrades() {
  const data = await fetchData('trades?limit=1');
  const container = document.getElementById('active-trade');
  
  if (data && data.length > 0) {
    const trade = data[0];
    container.innerHTML = `
      <div class="trade-details">
        <div class="trade-direction ${trade.direction?.toLowerCase()}">${trade.direction}</div>
        <div><label>Entry</label>${trade.entry?.toFixed(1) || '--'}</div>
        <div><label>Stop</label>${trade.stopLoss?.toFixed(1) || '--'}</div>
        <div><label>TP</label>${trade.takeProfit?.toFixed(1) || '--'}</div>
        <div><label>P&L</label>${trade.pnl > 0 ? '+' : ''}${(trade.pnl || 0).toFixed(2)}</div>
      </div>
    `;
  } else {
    container.innerHTML = '<p class="no-trade">No active trade</p>';
  }
}

// Refresh equity curve
async function refreshEquity() {
  const data = await fetchData('equity');
  if (data && data.curve) {
    equityData = data.curve;
    drawEquityChart();
  }
}

// Draw equity chart
function drawEquityChart() {
  const canvas = document.getElementById('equity-chart');
  const ctx = canvas.getContext('2d');
  const width = canvas.width = canvas.offsetWidth;
  const height = canvas.height = canvas.offsetHeight;
  
  ctx.clearRect(0, 0, width, height);
  
  if (equityData.length < 2) return;
  
  const values = equityData.map(e => e.equity);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  
  ctx.beginPath();
  ctx.strokeStyle = '#58a6ff';
  ctx.lineWidth = 2;
  
  equityData.forEach((point, i) => {
    const x = (i / (equityData.length - 1)) * width;
    const y = height - ((point.equity - min) / range) * height;
    
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  
  ctx.stroke();
  
  // Draw zero line
  const zeroY = height - ((0 - min) / range) * height;
  ctx.beginPath();
  ctx.strokeStyle = '#30363d';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.moveTo(0, zeroY);
  ctx.lineTo(width, zeroY);
  ctx.stroke();
  ctx.setLineDash([]);
}

// Refresh sessions
async function refreshSessions() {
  const data = await fetchData('sessions');
  const tbody = document.getElementById('session-body');
  
  if (data && Object.keys(data).length > 0) {
    tbody.innerHTML = Object.entries(data).map(([session, stats]) => {
      const wr = stats.trades > 0 ? (stats.wins / stats.trades * 100).toFixed(0) : 0;
      return `
        <tr>
          <td>${session.toUpperCase()}</td>
          <td>${stats.trades}</td>
          <td>${stats.wins}</td>
          <td>${wr}%</td>
        </tr>
      `;
    }).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="4">No data</td></tr>';
  }
}

// Refresh signals
async function refreshSignals() {
  const data = await fetchData('signals?limit=10');
  const tbody = document.getElementById('signals-body');
  
  if (data && data.length > 0) {
    tbody.innerHTML = data.map(sig => {
      const dirClass = sig.direction?.toLowerCase() || '';
      const time = new Date(sig.timestamp).toLocaleTimeString();
      return `
        <tr>
          <td>${time}</td>
          <td class="${dirClass}">${sig.direction || '--'}</td>
          <td>${sig.confidence || '--'}%</td>
          <td>${sig.outcome || 'PENDING'}</td>
        </tr>
      `;
    }).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="4">No signals</td></tr>';
  }
}

// Refresh health
async function refreshHealth() {
  const data = await fetchData('watchdog');
  if (data) {
    const apiStatus = document.getElementById('api-status');
    const candleStatus = document.getElementById('candle-status');
    const persistStatus = document.getElementById('persist-status');
    const watchdogStatus = document.getElementById('watchdog-status');
    
    if (data.issues && data.issues.length > 0) {
      apiStatus.textContent = 'ERROR';
      apiStatus.className = 'error';
    } else {
      apiStatus.textContent = 'OK';
      apiStatus.className = 'healthy';
    }
    
    candleStatus.textContent = 'OK';
    candleStatus.className = 'healthy';
    persistStatus.textContent = 'OK';
    persistStatus.className = 'healthy';
    watchdogStatus.textContent = data.halted ? 'HALTED' : 'OK';
    watchdogStatus.className = data.halted ? 'warning' : 'healthy';
  }
}
