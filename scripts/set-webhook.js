import 'dotenv/config';

const token = process.env.BOT_TOKEN;
const base = process.argv[2] || process.env.VERCEL_BOT_URL;

if (!token || !base) {
  console.error(
    'Usage: node scripts/set-webhook.js https://your-app.vercel.app\n' +
      'Or set VERCEL_BOT_URL in .env',
  );
  process.exit(1);
}

const url = `${base.replace(/\/$/, '')}/api/telegram`;

const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    url,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: true,
  }),
});
const json = await res.json();
console.log(json);

const info = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`).then((r) =>
  r.json(),
);
console.log('Webhook info:', info.result);
