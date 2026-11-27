/**
 * Local mode (ноут): long polling.
 * Vercel mode: api/telegram.js + webhook (ноут не нужен).
 */
import 'dotenv/config';
import { createBot, setupBotExtras } from './src/bot.js';

const bot = createBot(process.env.BOT_TOKEN);

bot.start({
  onStart: async (info) => {
    console.log(`Local bot @${info.username} (polling)`);
    console.log(`WEBAPP_URL=${process.env.WEBAPP_URL}`);
    await setupBotExtras(bot);
  },
});
