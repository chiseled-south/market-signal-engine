/**
 * reports/dailyReport.js - Daily performance report generator
 */

function generateDailyReport(analytics, date = new Date()) {
  const report = {
    date: date.toISOString().split('T')[0],
    generated: new Date().toISOString(),
    summary: {},
    details: {}
  };
  
  // Today filter
  const todayStart = new Date(date);
  todayStart.setHours(0, 0, 0, 0);
  
  const todayTrades = analytics.state.tradeHistory?.filter(t => 
    t.timestamp >= todayStart.getTime()
  ) || [];
  
  // Summary
  report.summary = {
    tradesCount: todayTrades.length,
    wins: todayTrades.filter(t => t.pnl > 0).length,
    losses: todayTrades.filter(t => t.pnl < 0).length,
    totalPnl: todayTrades.reduce((sum, t) => sum + t.pnl, 0),
    winRate: todayTrades.length > 0 
      ? (todayTrades.filter(t => t.pnl > 0).length / todayTrades.length * 100).toFixed(1) + '%'
      : 'N/A'
  };
  
  // Session breakdown
  const sessionStats = {};
  todayTrades.forEach(t => {
    const session = t.session || 'unknown';
    if (!sessionStats[session]) {
      sessionStats[session] = { trades: 0, pnl: 0 };
    }
    sessionStats[session].trades++;
    sessionStats[session].pnl += t.pnl;
  });
  report.details.sessions = sessionStats;
  
  return report;
}

module.exports = {
  generateDailyReport
};