const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });

// Канал для автопостинга
const CHANNEL_ID = "@xwiuxpricemarket";

// Функция получения курса
async function getTonPrice() {
  try {
    const res = await axios.get("https://api.mexc.com/api/v3/ticker/price?symbol=TONUSDT");
    const tonPriceUsd = parseFloat(res.data.price);
    const uzsRate = 12700; // примерный курс USD → UZS, можно заменить API
    const tonPriceUzs = tonPriceUsd * uzsRate + 5000;
    return Math.round(tonPriceUzs).toLocaleString("ru-RU") + " сум";
  } catch (err) {
    console.error("Ошибка получения курса:", err);
    return null;
  }
}

// Отправка цены в канал каждые 15 секунд
let lastPrice = null;
setInterval(async () => {
  const price = await getTonPrice();
  if (price && price !== lastPrice) {
    bot.sendMessage(CHANNEL_ID, `💎 Текущий курс TON: ${price}`);
    lastPrice = price;
  }
}, 15000);

// Команда /price
bot.onText(/\/price/, async (msg) => {
  const chatId = msg.chat.id;
  const price = await getTonPrice();
  bot.sendMessage(chatId, `💎 Курс TON: ${price}`);
});

// Команда /buy с кнопкой
bot.onText(/\/buy/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, "Вы можете купить TON здесь:", {
    reply_markup: {
      inline_keyboard: [[{ text: "🛒 Купить", url: "https://t.me/xwiux3013" }]]
    }
  });
});

console.log("✅ Bot started...");
