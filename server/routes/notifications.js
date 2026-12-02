// routes/notifications.js
import express from 'express';
const router = express.Router();
import notificationService from '../services/notificationService.js';

// Send bet notification
router.post('/bet-added', async (req, res) => {
  try {
    const { bet } = req.body;

    if (!bet) {
      return res.status(400).json({ error: 'Bet data is required' });
    }

    const message = notificationService.formatBetMessage(bet, 'added');

    // Send Telegram notification
    const telegramResult = await notificationService.sendTelegramNotification(message);

    res.json({
      success: telegramResult.success,
      message: telegramResult.success ? 'Telegram notification sent' : 'Failed to send Telegram notification',
      result: telegramResult
    });

  } catch (error) {
    console.error('Notification error:', error);
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

export default router;