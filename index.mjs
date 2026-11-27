import 'dotenv/config';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createBot, setupBotExtras } = require('./src/bot.cjs');

const bot = createBot(process.env.BOT_TOKEN);

bot.start({
  onStart: async (info) => {
    console.log(`Local bot @${info.username} (polling)`);
    console.log(`WEBAPP_URL=${process.env.WEBAPP_URL}`);
    await setupBotExtras(bot);
  },
});
