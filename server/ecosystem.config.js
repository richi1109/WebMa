module.exports = {
  apps: [{
    name: 'webma',
    script: './start.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'development',
      PORT: 5000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000,
      JWT_SECRET: 'mi-clave-secreta-super-segura-para-produccion-2024'
    }
  }]
};
