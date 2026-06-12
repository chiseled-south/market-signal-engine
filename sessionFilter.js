{
  "name": "market-signal-engine",
  "version": "1.0.0",
  "description": "EMA crossover trading signal engine with risk management",
  "market": "US100",
  
  "risk": {
    "riskPercent": 0.5,
    "atrMultiplier": 1.5,
    "maxExposure": 2,
    "minRR": 1.5,
    "maxDailyRisk": 2,
    "maxDrawdown": 5
  },
  
  "strategy": {
    "emaShort": 50,
    "emaLong": 200,
    "atrPeriod": 14,
    "atrMultiplier": 1.5
  },
  
  "filters": {
    "confidenceThreshold": 80,
    "cooldownBars": 10
  },
  
  "sessions": {
    "nyOpen": true,
    "nySession": true,
    "nyClose": true,
    "londonSession": true,
    "sydneySession": false,
    "tokyoSession": false
  },
  
  "alerts": {
    "provider": "telegram",
    "target": null,
    "telegram": {
      "botToken": null,
      "chatId": null
    },
    "discord": {
      "webhookUrl": null
    },
    "whatsapp": {
      "phoneNumber": null
    }
  },
  
  "persistence": {
    "stateFile": "./state/state.json",
    "autoSave": true,
    "backupEnabled": true
  },
  
  "watchdog": {
    "enabled": true,
    "staleThreshold": 300000,
    "maxDrift": 60000
  },
  
  "broker": {
    "enabled": false,
    "provider": null,
    "apiKey": null
  }
}