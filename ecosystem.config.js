// PM2: pm2 startOrReload ecosystem.config.js --update-env
// The settings come from .env, nothing secret belongs in here.
module.exports = {
  apps: [{
    name: 'sailora-api',
    script: 'src/server.js',
    cwd: __dirname,
    instances: 1,
    exec_mode: 'fork',
    // Waits longer after each failure instead of restarting without end.
    exp_backoff_restart_delay: 1000,
    max_memory_restart: '256M',
    time: true,
    env: {NODE_ENV: 'production'}
  }]
};
