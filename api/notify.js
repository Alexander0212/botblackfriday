const { Bot, InlineKeyboard } = require('grammy');

const CHANNEL_URL = 'https://t.me/+ljvvhxwMLuNiZjQy';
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

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function parseUser(initData) {
  if (!initData || typeof initData !== 'string') return null;
  try {
    const params = new URLSearchParams(initData);
    const raw = params.get('user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function prizeKeyboard() {
  return new InlineKeyboard()
    .url(`Написати @${MANAGER_USERNAME}`, `https://t.me/${MANAGER_USERNAME}`)
    .row()
    .url('Закритий канал', CHANNEL_URL);
}

module.exports = async function handler(req, res) {
  cors(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const user =
      parseUser(body.initData) ||
      (body.userId ? { id: Number(body.userId), first_name: body.firstName || '' } : null);

    if (!user?.id) {
      res.statusCode = 400;
      res.end(JSON.stringify({ ok: false, error: 'no_user' }));
      return;
    }

    if (!process.env.BOT_TOKEN) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, error: 'no_token' }));
      return;
    }

    const prizeMeta = PRIZES[body.prizeId] || {
      title: body.title || 'Приз',
      desc: body.desc || '',
    };

    const text =
      `🎉 Вітаємо! Колесо зупинилось — і цей приз твій!\n\n` +
      `${prizeMeta.title}\n${prizeMeta.desc}\n\n` +
      `Щоб активувати його:\n` +
      `1️⃣ Зроби скрін свого призу\n` +
      `2️⃣ Надішли його нам 👉 @${MANAGER_USERNAME}\n\n` +
      `Ми активуємо приз і все розкажемо 🖤\n\n` +
      `⏳ Приз діє 72 години з моменту виграшу. Встигни забрати!`;

    const bot = new Bot(process.env.BOT_TOKEN);
    await bot.api.sendMessage(user.id, text, {
      reply_markup: prizeKeyboard(),
    });

    res.statusCode = 200;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ ok: true }));
  } catch (err) {
    console.error('notify error', err);
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: String(err.message || err) }));
  }
};
