# Quick Start (read me first)

This is the simplest way to run **market-signal-engine**. No coding required.

> This tool generates *technical trading signals* (EMA crossover + ATR stops)
> for testing and educational use. It is **not financial advice**, and the
> performance numbers in the docs are historical, not a promise of future
> results. Never trade money you can't afford to lose.

---

## Step 1 — Install Node.js (one time)

The engine runs on Node.js. If you don't already have it:

1. Go to **https://nodejs.org/**
2. Download the **LTS** version for your system.
3. Install it (just click through the installer).

To check it worked, you can open a terminal / command prompt and type
`node --version` — you should see something like `v20.x.x` or higher.

## Step 2 — Start it

**Windows:** double-click **`start.bat`**

**Mac / Linux:** double-click **`start.sh`**
(or open a terminal in this folder and run `./start.sh`)

The first launch installs everything automatically (needs internet, ~30s).
After that it's instant.

## Step 3 — Open the dashboard

When you see "Server running at http://localhost:3000", open that link in
your browser. You'll get the live dashboard.

To stop it, press **Ctrl+C** in the terminal window (or just close it).

---

## Want to see a signal right now?

Open a terminal in this folder and run:

```
npm run demo
```

This runs a built-in example that produces a real trade signal and walks
through the whole pipeline (signal → risk → analytics → alert preview).

## Optional — guided configuration

To set your market, risk level, and alerts interactively:

```
npm run setup
```

## Optional — alerts (Telegram / Discord)

1. Copy `.env.example` to a new file named `.env`
2. Fill in your Telegram bot token or Discord webhook URL
3. Restart

That's it. If something doesn't work, see the "Troubleshooting" section at
the bottom of `README.md`.
