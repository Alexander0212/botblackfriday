const { Bot, InlineKeyboard, Keyboard } = require('grammy');
const { loadSpins, saveSpins, weekKey } = require('./store.cjs');

/** Hardcoded production links (ignore stale Vercel env) */
const CHANNEL_URL = 'https://t.me/+ljvvhxwMLuNiZjQy';
const WEBAPP_URL =
  process.env.WEBAPP_URL || 'https://sparkly-cendol-e14a4e.netlify.app';
const MANAGER_USERNAME = 'dora_avanti';

const PRIZES = {
  jackpot: {
    title: 'ДЖЕКПОТ',
    desc: 'Безкоштовна 2-годинна VIP-сесія з Галиною Дорошенко',
  },
  mini: {
    title: 'МІНІПРОДУКТ',
    desc: '$9 замість $79 — знижка 88 %',
  },
  growth: {
    title: 'ТАРИФ «РІСТ»',
    desc: 'Апгрейд: «Ріст» за ціною «Стандарт»',
  },
  ai: {
    title: 'AI-КЛУБ',
    desc: 'Оплачуєш місяць — другий у подарунок',
  },
  coupon: {
    title: '−200 €',
    desc: 'Купон на будь-який тариф AVANTI',
  },
};

const WEIGHTS = [
  { id: 'jackpot', weight: 1 },
  { id: 'mini', weight: 3 },
  { id: 'growth', weight: 6 },
  { id: 'ai', weight: 2 },
  { id: 'coupon', weight: 88 },
];

function jackpotCountThisWeek(rows) {
  const week = weekKey();
  return rows.filter((r) => r.prizeId === 'jackpot' && r.week === week).length;
}

function pickPrize(rows) {
  let list = WEIGHTS;
  if (jackpotCountThisWeek(rows) >= 2) {
    list = WEIGHTS.filter((p) => p.id !== 'jackpot');
  }
  const total = list.reduce((s, p) => s + p.weight, 0);
  let roll = Math.random() * total;
  for (const p of list) {
    roll -= p.weight;
    if (roll <= 0) return p.id;
  }
  return 'coupon';
}

function channelKeyboard() {
  const kb = new InlineKeyboard();
  kb.url(`Написати @${MANAGER_USERNAME}`, `https://t.me/${MANAGER_USERNAME}`);
  if (CHANNEL_URL) kb.row().url('Закритий канал', CHANNEL_URL);
  return kb;
}

function wheelKeyboard() {
  return new Keyboard()
    .webApp('🎡 Крутити колесо', WEBAPP_URL)
    .resized()
    .persistent();
}

function startInlineKeyboard() {
  return new InlineKeyboard().webApp('🎡 Крутити колесо', WEBAPP_URL);
}

function startText(name) {
  return (
    `Привіт, ${name}! 🎁\n\n` +
    `Це безпрограшне колесо фортуни AVANTI на Чорну п'ятницю.\n` +
    `Одне обертання — і ти гарантовано забираєш приз.\n\n` +
    `Що може випасти:\n` +
    `• Джекпот — VIP-сесія 2 год з Галиною\n` +
    `• Мініпродукт — $9 замість $79\n` +
    `• Тариф «Ріст» за ціною «Стандарт»\n` +
    `• AI-клуб — місяць у подарунок\n` +
    `• Купон −200 € на будь-який тариф AVANTI\n\n` +
    `Колесо відкрите лише 3 години.\n` +
    `Натискай кнопку нижче 👇`
  );
}

function createBot(token = process.env.BOT_TOKEN) {
  if (!token) throw new Error('Missing BOT_TOKEN');

  const bot = new Bot(token);

  bot.command('start', async (ctx) => {
    const name = ctx.from?.first_name || 'там';
    await ctx.reply(startText(name), { reply_markup: wheelKeyboard() });
    await ctx.reply('Готова крутити?', {
      reply_markup: startInlineKeyboard(),
    });
  });

  bot.command('prize', async (ctx) => {
    const rows = loadSpins();
    const mine = [...rows].reverse().find((r) => r.userId === ctx.from?.id);
    if (!mine) {
      await ctx.reply('Ти ще не крутила колесо. Натисни «Крутити колесо».', {
        reply_markup: wheelKeyboard(),
      });
      return;
    }
    const prize = PRIZES[mine.prizeId] || { title: mine.title, desc: mine.desc };
    await ctx.reply(
      `Твій приз: ${prize.title}\n${prize.desc}\n\n` +
        `Приз діє 72 години.\n` +
        `Щоб активувати — зайди в канал і напиши менеджеру «ПРИЗ».`,
      { reply_markup: channelKeyboard() },
    );
  });

  bot.on('message:web_app_data', async (ctx) => {
    let payload;
    try {
      payload = JSON.parse(ctx.message.web_app_data.data);
    } catch {
      await ctx.reply('Не вдалося прочитати результат. Спробуй ще раз.');
      return;
    }

    const userId = ctx.from.id;
    const rows = loadSpins();
    const already = rows.find((r) => r.userId === userId && !r.extra);
    if (already && payload.type === 'wheel_result') {
      const prize = PRIZES[already.prizeId] || already;
      await ctx.reply(
        `Ти вже крутила колесо.\nТвій приз: ${prize.title}\n${prize.desc || ''}`,
        { reply_markup: channelKeyboard() },
      );
      return;
    }

    let prizeId = payload.prizeId;
    if (!PRIZES[prizeId]) prizeId = pickPrize(rows);
    if (prizeId === 'jackpot' && jackpotCountThisWeek(rows) >= 2) {
      prizeId = 'coupon';
    }

    const prize = PRIZES[prizeId];
    rows.push({
      userId,
      username: ctx.from.username || null,
      firstName: ctx.from.first_name || null,
      lastName: ctx.from.last_name || null,
      prizeId,
      title: prize.title,
      desc: prize.desc,
      at: Date.now(),
      expiresAt: Date.now() + 72 * 60 * 60 * 1000,
      week: weekKey(),
      extra: false,
    });
    saveSpins(rows);

    await ctx.reply(
      `🎉 Вітаємо! Колесо зупинилось — і цей приз твій!\n\n` +
        `${prize.title}\n${prize.desc}\n\n` +
        `Щоб активувати його:\n` +
        `1️⃣ Зроби скрін свого призу\n` +
        `2️⃣ Надішли його нам 👉 @${MANAGER_USERNAME}\n\n` +
        `Ми активуємо приз і все розкажемо 🖤\n\n` +
        `⏳ Приз діє 72 години з моменту виграшу. Встигни забрати!`,
      { reply_markup: channelKeyboard() },
    );
  });

  bot.catch((err) => console.error('Bot error', err));
  return bot;
}

async function setupBotExtras(bot) {
  try {
    await bot.api.setChatMenuButton({
      menu_button: {
        type: 'web_app',
        text: 'Колесо',
        web_app: { url: WEBAPP_URL },
      },
    });
  } catch (e) {
    console.warn('Menu button:', e.description || e.message);
  }
}

module.exports = { createBot, setupBotExtras };
