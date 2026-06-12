#!/usr/bin/env bash
#
# start.sh - One-step launcher for macOS / Linux
#
# Double-click it (or run ./start.sh in a terminal). It will:
#   1. Check that Node.js is installed
#   2. Install dependencies the first time
#   3. Start the dashboard at http://localhost:3000
#
set -e

# Move to the folder this script lives in, so it works from anywhere.
cd "$(dirname "$0")"

echo "================================================"
echo "  market-signal-engine launcher"
echo "================================================"

if ! command -v node >/dev/null 2>&1; then
  echo
  echo "ERROR: Node.js is not installed."
  echo "Install the LTS version from https://nodejs.org/ and run this again."
  echo
  read -p "Press Enter to close..." _
  exit 1
fi

echo "Node.js version: $(node --version)"

if [ ! -d "node_modules" ]; then
  echo
  echo "First run — installing dependencies (this needs internet, ~30s)..."
  npm install
fi

echo
echo "Starting dashboard... open http://localhost:3000 in your browser."
echo "Press Ctrl+C in this window to stop it."
echo
npm start
