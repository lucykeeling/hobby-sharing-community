// pm2 process file. Run from the repository root: pm2 startOrReload deploy/ecosystem.config.js
const path = require('path');

module.exports = {
  apps: [
    {
      name: 'hsc-backend',
      cwd: path.join(__dirname, '..', 'backend'),
      script: 'server.js',
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M',
      env: { NODE_ENV: 'production' },
    },
  ],
};
