const { webhookCallback } = require('grammy');
const { createBot, setupBotExtras } = require('../src/bot.cjs');

const bot = createBot(process.env.BOT_TOKEN);
const handleUpdate = webhookCallback(bot, 'http');

let ready = false;

async function ensureReady() {
  if (ready) return;
  await bot.init();
  await setupBotExtras(bot);
  ready = true;
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    res.statusCode = 200;
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    res.end('AVANTI wheel bot OK — webhook /api/telegram');
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  try {
    await ensureReady();
    await handleUpdate(req, res);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end('error');
    }
  }
};
