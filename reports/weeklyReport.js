/**
 * reports/weeklyReport.js - Weekly performance report generator
 */

function generateWeeklyReport(analytics, weekStart = new Date()) {
  const report = {
    weekStart: weekStart.toISOString().split('T')[0],
    generated: new Date().toISOString(),
    summary: {},
    daily: [],
    metrics: {}
  };
  
  // Week start (Monday)
  const start = new Date(weekStart);
  start.setDate(start.getDate() - start.getDay());
  start.setHours(0, 0, 0, 0);
  
  const weekTrades = analytics.state.tradeHistory?.filter(t =>
    t.timestamp >= start.getTime()
  ) || [];
  
  // Daily breakdown
  const dailyStats = {};
  weekTrades.forEach(t => {
    const day = new Date(t.timestamp).toDateString();
    if (!dailyStats[day]) {
      dailyStats[day] = { trades: 0, wins: 0, pnl: 0 };
    }
    dailyStats[day].trades++;
    if (t.pnl > 0) dailyStats[day].wins++;
    dailyStats[day].pnl += t.pnl;
  });
  
  report.daily = Object.entries(dailyStats).map(([day, stats]) => ({
    date: day,
    ...stats
  }));
  
  // Summary
  report.summary = {
    totalTrades: weekTrades.length,
    totalPnl: weekTrades.reduce((sum, t) => sum + t.pnl, 0),
    avgDaily: weekTrades.length > 0 
      ? weekTrades.reduce((sum, t) => sum + t.pnl, 0) / Object.keys(dailyStats).length
      : 0
  };
  
  // Key metrics
  report.metrics = {
    winRate: analytics.getWinRate().toFixed(1) + '%',
    expectancy: analytics.getExpectancy().toFixed(2),
    profitFactor: analytics.getProfitFactor().toFixed(2),
    maxDrawdown: analytics.state.maxDrawdown.toFixed(1) + '%'
  };
  
  return report;
}

module.exports = {
  generateWeeklyReport
};