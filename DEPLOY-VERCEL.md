# Бот на Vercel (бесплатно, ноут не нужен)

## Важно
На Vercel бот работает через **webhook**, не через `npm start`.
Пока локальный `npm start` запущен — выключи его (иначе конфликт).

## Шаги

1. На экране Vercel: **перетащи папку `bot`** (Drag & drop)  
   или залей репозиторий с root = `bot`
2. **Environment Variables** добавь:
   - `BOT_TOKEN`
   - `CHANNEL_ID`
   - `CHANNEL_URL`
   - `WEBAPP_URL`
   - `MANAGER_USERNAME`
3. Deploy → скопируй URL вида `https://xxxx.vercel.app`
4. На своём ПК в папке bot выполни:
   ```bash
   node scripts/set-webhook.js https://xxxx.vercel.app
   ```
5. В Telegram: `/start` у `@blackfridayavanti_bot`

Готово — бот отвечает с сервера Vercel.
