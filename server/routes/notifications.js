// routes/notifications.js
const express = require('express');
const router = express.Router();
const notificationService = require('../services/notificationService');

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

module.exports = router;