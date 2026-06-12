/**
 * live/alpacaFeed.js - Real market data from Alpaca
 *
 * Pulls historical OHLC bars for a symbol (default QQQ) from Alpaca's
 * market-data API and converts them into the candle shape the signal
 * engine expects: { time (unix seconds), open, high, low, close, volume }.
 *
 * Free Alpaca accounts use the IEX data feed (feed=iex), which is what
 * this defaults to. The same API key + secret used for paper trading
 * also work for market data.
 *
 * Requires Node 18+ (uses the built-in global fetch). No extra packages.
 */

const DATA_URL = process.env.ALPACA_DATA_URL || 'https://data.alpaca.markets';
const FEED = process.env.ALPACA_FEED || 'iex';

/**
 * Map an Alpaca bar to the engine's candle format.
 * Alpaca bar: { t: ISO8601, o, h, l, c, v }
 */
function toCandle(bar) {
  return {
    time: Math.floor(Date.parse(bar.t) / 1000),
    open: bar.o,
    high: bar.h,
    low: bar.l,
    close: bar.c,
    volume: bar.v
  };
}

/**
 * Parse a raw Alpaca bars response body into ascending candles.
 * Exposed separately so it can be unit-tested without the network.
 */
function parseBarsResponse(json) {
  const bars = (json && json.bars) || [];
  return bars
    .map(toCandle)
    .filter(c => Number.isFinite(c.close))
    .sort((a, b) => a.time - b.time);
}

/**
 * Fetch recent candles for a symbol.
 *
 * @param {Object} opts
 * @param {string} opts.symbol     - e.g. 'QQQ'
 * @param {string} opts.timeframe  - Alpaca timeframe, e.g. '15Min'
 * @param {number} opts.lookbackDays - how far back to request (default 40)
 * @param {string} opts.apiKey     - Alpaca API key id
 * @param {string} opts.apiSecret  - Alpaca API secret
 * @returns {Promise<Array>} ascending candles
 */
async function fetchCandles(opts = {}) {
  const symbol = opts.symbol || process.env.SYMBOL || 'QQQ';
  const timeframe = opts.timeframe || process.env.TIMEFRAME || '15Min';
  const lookbackDays = opts.lookbackDays || 40;
  const apiKey = opts.apiKey || process.env.ALPACA_API_KEY_ID;
  const apiSecret = opts.apiSecret || process.env.ALPACA_API_SECRET_KEY;

  if (!apiKey || !apiSecret) {
    throw new Error('Missing Alpaca credentials (ALPACA_API_KEY_ID / ALPACA_API_SECRET_KEY)');
  }
  if (typeof fetch !== 'function') {
    throw new Error('global fetch not available - please use Node.js 18 or newer');
  }

  const start = new Date(Date.now() - lookbackDays * 24 * 60 * 60 * 1000).toISOString();
  const params = new URLSearchParams({
    timeframe,
    start,
    limit: '10000',
    adjustment: 'raw',
    feed: FEED,
    sort: 'asc'
  });

  let allBars = [];
  let pageToken = null;
  let guard = 0;

  do {
    if (pageToken) params.set('page_token', pageToken);
    const url = `${DATA_URL}/v2/stocks/${encodeURIComponent(symbol)}/bars?${params.toString()}`;

    const res = await fetch(url, {
      headers: {
        'APCA-API-KEY-ID': apiKey,
        'APCA-API-SECRET-KEY': apiSecret,
        Accept: 'application/json'
      }
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Alpaca data request failed: HTTP ${res.status} ${res.statusText} ${body}`.trim());
    }

    const json = await res.json();
    if (json && Array.isArray(json.bars)) {
      allBars = allBars.concat(json.bars);
    }
    pageToken = json && json.next_page_token ? json.next_page_token : null;
    guard++;
  } while (pageToken && guard < 20);

  return parseBarsResponse({ bars: allBars });
}

module.exports = { fetchCandles, parseBarsResponse, toCandle };
