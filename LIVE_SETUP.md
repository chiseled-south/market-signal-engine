{
  "name": "Aggressive",
  "description": "Higher risk tolerance for increased position sizing",
  "market": "US100",
  "strategy": {
    "emaShort": 50,
    "emaLong": 200,
    "atrPeriod": 14,
    "atrMultiplier": 1.2
  },
  "risk": {
    "riskPercent": 1.0,
    "maxExposure": 3,
    "minRR": 1.2,
    "maxDailyRisk": 3.0,
    "maxDrawdown": 8.0
  },
  "filters": {
    "confidenceThreshold": 75,
    "cooldownBars": 5
  },
  "sessions": {
    "nyOpen": true,
    "nySession": true,
    "nyClose": true,
    "londonSession": true
  },
  "alerts": {
    "provider": "discord"
  }
}