const { webhookCallback } = require('grammy');
const { createBot, setupBotExtras } = require('../src/bot.cjs');

let bot;
let handleUpdate;
let ready = false;

function getBot() {
  if (!bot) {
    if (!process.env.BOT_TOKEN) {
      throw new Error('BOT_TOKEN is not set in Vercel Environment Variables');
    }
    bot = createBot(process.env.BOT_TOKEN);
    handleUpdate = webhookCallback(bot, 'http');
  }
  return bot;
}

async function ensureReady() {
  if (ready) return;
  getBot();
  await bot.init();
  await setupBotExtras(bot);
  ready = true;
}

module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const hasToken = Boolean(process.env.BOT_TOKEN);
    res.statusCode = 200;
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    res.end(
      hasToken
        ? 'AVANTI wheel bot OK — webhook /api/telegram'
        : 'AVANTI wheel bot: add BOT_TOKEN in Vercel Environment Variables, then Redeploy',
    );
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
      res.end(String(err.message || 'error'));
    }
  }
};
