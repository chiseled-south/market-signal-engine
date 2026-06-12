module.exports = {
  apps: [{
    name: 'market-signal-engine',
    script: 'dashboard/server.js',
    cwd: '/opt/market-signal-engine',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      LOG_LEVEL: 'info'
    },
    error_file: '/var/log/market-signal-engine/error.log',
    out_file: '/var/log/market-signal-engine/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '500M',
    restart_delay: 5000,
    cron_restart: '0 6 * * *',  // Daily restart at 6am
    kill_timeout: 10000
  }]
};