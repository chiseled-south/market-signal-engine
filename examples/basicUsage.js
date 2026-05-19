/**
 * examples/basicUsage.js - Basic usage example
 * 
 * Demonstrates how to use the signal engine in isolation
 */

const { generateSignal, validateSignal } = require('../core/signalEngine');

// Sample candle data (15-minute candles for US100)
const sampleCandles = [
  { time: 1700000000, open: 16500, high: 16520, low: 16495, close: 16510 },
  { time: 1700000100, open: 16510, high: 16530, low: 16505, close: 16525 },
  { time: 1700000200, open: 16525, high: 16540, low: 16520, close: 16535 },
  { time: 1700000300, open: 16535, high: 16550, low: 16530, close: 16545 },
  { time: 1700000400, open: 16545, high: 16560, low: 16540, close: 16555 },
  // ... more candles for EMA calculation
];

// Configuration
const config = {
  market: 'US100',
  emaShort: 50,
  emaLong: 200,
  atrPeriod: 14,
  atrMultiplier: 1.5,
  confidenceThreshold: 80,
  sessions: {
    nyOpen: true,
    nySession: true,
    nyClose: true
  }
};

// Generate signal from context
const context = {
  candles: sampleCandles,
  timestamp: Date.now()
};

const signal = generateSignal(context, config);

if (signal) {
  console.log('Signal Generated:');
  console.log(JSON.stringify(signal, null, 2));
  
  const validation = validateSignal(signal);
  console.log('\nValidation:', validation);
} else {
  console.log('No signal generated from this data');
}

// Example: Generating a signal with custom settings
const customConfig = {
  ...config,
  confidenceThreshold: 85,
  riskPercent: 1.0
};

console.log('\n--- Testing with custom config ---');
const signal2 = generateSignal(context, customConfig);
console.log(signal2 ? signal2 : 'No signal');

module.exports = { sampleCandles, config };