version: '3.8'

services:
  market-signal-engine:
    build:
      context: ..
      dockerfile: deployment/Dockerfile
    container_name: market-signal-engine
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - ALERT_PROVIDER=${ALERT_PROVIDER:-none}
      - TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}
      - TELEGRAM_CHAT_ID=${TELEGRAM_CHAT_ID}
      - DISCORD_WEBHOOK_URL=${DISCORD_WEBHOOK_URL}
      - DASHBOARD_PORT=3000
      - LOG_LEVEL=info
    volumes:
      - ./state:/app/state
      - ./logs:/app/logs
    networks:
      - signal-network

networks:
  signal-network:
    driver: bridge