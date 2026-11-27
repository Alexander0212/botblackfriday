# Бот на сервере (Railway) — ноут не нужен

## Что где живёт

| Часть | Куда | Что заливать |
|--------|------|----------------|
| Колесо (Mini App) | **Netlify** | папка `dist` (сайт) |
| Бот (сообщения /start) | **Railway** | папка `bot` |

Netlify для бота не подходит нормально. Railway = простой сервер 24/7.

## Шаги (5–10 минут)

1. Зайди на https://railway.app → Login (через GitHub)
2. **New Project** → **Deploy from GitHub**  
   (сначала залей этот репозиторий на GitHub)  
   **или** **Empty Project** → **Add Service** → **GitHub Repo** / upload
3. Root Directory укажи: `bot`
4. В **Variables** добавь:

```
BOT_TOKEN=твой_токен
CHANNEL_ID=-1005844120385
CHANNEL_URL=https://t.me/+5q8qT4BZoFI3OTAy
WEBAPP_URL=https://sparkly-cendol-e14a4e.netlify.app
MANAGER_USERNAME=avanti_manager
```

5. Deploy → дождись статуса **Online**
6. На ноуте бота можно **выключить** (`Ctrl+C` в терминале)

## Локально больше не обязательно

Пока Railway Online — `/start` в Telegram отвечает с сервера.
