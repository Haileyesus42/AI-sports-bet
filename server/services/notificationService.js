// services/notificationService.js
const axios = require('axios');

class NotificationService {
  constructor() {
    this.telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
    this.telegramChatId = process.env.TELEGRAM_CHAT_ID;
  }

  // Telegram Notification
  async sendTelegramNotification(message) {
    try {
      if (!this.telegramBotToken || !this.telegramChatId) {
        console.warn('Telegram credentials not configured');
        return { success: false, error: 'Telegram not configured' };
      }

      const url = `https://api.telegram.org/bot${this.telegramBotToken}/sendMessage`;
      
      const response = await axios.post(url, {
        chat_id: this.telegramChatId,
        text: message,
        parse_mode: 'HTML'
      });

      return { success: true, data: response.data };
    } catch (error) {
      console.error('Telegram notification error:', error);
      return { success: false, error: error.message };
    }
  }

  // Format bet message for notifications
  formatBetMessage(bet, action = 'added') {
    return `🎯 <b>New Bet ${action}</b>\n\n` +
           `🏀 <b>Sport:</b> ${bet.sport}\n` +
           `⚔️ <b>Game:</b> ${bet.game}\n` +
           `📊 <b>Market:</b> ${bet.market}\n` +
           `🎯 <b>Side:</b> ${bet.side}\n` +
           `📈 <b>Line:</b> ${bet.line}\n` +
           `💰 <b>Price:</b> ${bet.price}\n` +
           `🏦 <b>Sportsbook:</b> ${bet.sportsbook}\n` +
           `⏰ <b>Time:</b> ${new Date().toLocaleString()}`;
  }
}

module.exports = new NotificationService();