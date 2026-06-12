FROM node:20-alpine

# Labels
LABEL maintainer="market-signal-engine"
LABEL description="EMA crossover trading signal engine"

# Working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application code
COPY . .

# Create required directories
RUN mkdir -p logs state

# Expose dashboard port
EXPOSE 3000

# Environment variables
ENV NODE_ENV=production

# Start command
CMD ["node", "dashboard/server.js"]