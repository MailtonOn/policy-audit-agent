module.exports = {
  // API Onfly
  ONFLY_API: 'https://api.onfly.com.br',
  TOKENS_URL: 'https://testehackaton.onrender.com/tokens',

  // Brevo SMTP
  SMTP_HOST: 'smtp-relay.brevo.com',
  SMTP_PORT: 587,
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  EMAIL_FROM: process.env.EMAIL_FROM || '',

  // Cron: a cada 10 minutos
  CRON_SCHEDULE: '*/10 * * * *',

  // Headers para passar pelo Cloudflare
  USER_AGENT: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36',
};
