{
  "strategyName": "Session Weighted Momentum",
  "version": "1.0.0",
  "validatedMarkets": ["US100"],
  "timeframe": "5m",
  "riskProfile": "Conservative",
  "validatedExpectancy": 0.57,
  "validatedDrawdown": 1.2,
  "validatedWinRate": 66,
  "validatedProfitFactor": 2.71,
  "mode": "Live Forward Test",
  "emaShort": 50,
  "emaLong": 200,
  "atrPeriod": 14,
  "atrMultiplier": 1.5,
  "confidenceThreshold": 80,
  "cooldownBars": 10,
  "riskPercent": 0.5,
  "minRR": 1.5,
  "sessions": {
    "nyOpen": true,
    "nySession": true,
    "nyClose": true,
    "londonSession": true
  },
  "description": "EMA 50/200 crossover with ATR stops, session weighting, and confidence filtering. Validated on US100 with 66% WR and 2.71 PF.",
  "frozen": true,
  "lastValidated": "2026-05-19"
}