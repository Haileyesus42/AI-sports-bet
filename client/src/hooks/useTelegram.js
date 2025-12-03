import { useState, useCallback, useEffect } from 'react';

export const useTelegram = () => {
  const BOT_TOKEN = "8387669078:AAFaLM8OFP9EWMdyLabxzqc75Lw3XWSLfEw";
  const BOT_USERNAME = "boltoddbot"; // REPLACE WITH YOUR ACTUAL BOT USERNAME
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Persistent subscriber storage
  const STORAGE_KEY = 'telegram_subscribers';

  // Load subscribers from localStorage on hook initialization
  useEffect(() => {
    loadSubscribers();
  }, []);

  const loadSubscribers = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSubscribers(parsed);
        return parsed;
      }
      return [];
    } catch (error) {
      console.error('Error loading subscribers:', error);
      return [];
    }
  }, []);

  const saveSubscribers = useCallback((subs) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subs));
      setSubscribers(subs);
    } catch (error) {
      console.error('Error saving subscribers:', error);
    }
  }, []);

  // Get bot info and create deep link
  const getBotLink = useCallback(() => {
    if (!BOT_USERNAME || BOT_USERNAME === "your_bot_username") {
      console.warn('⚠️ Please set your bot username in useTelegram.js');
      return "https://t.me/";
    }
    return `https://t.me/${BOT_USERNAME}?start=subscribe`;
  }, []);

  // Send welcome message to new subscriber
  const sendWelcomeMessage = useCallback(async (chatId) => {
    const welcomeMessage = `🤖 <b>Welcome to Bet Tracker Bot!</b>\n\n` +
      `You've successfully subscribed to receive betting alerts.\n\n` +
      `🔔 <b>You will receive:</b>\n` +
      `• New bet notifications\n` +
      `• Live odds updates\n` +
      `• Line movement alerts\n\n` +
      `Stay tuned for the latest betting opportunities!\n\n` +
      `<i>To unsubscribe, simply block this bot.</i>`;

    return await sendMessage(chatId, welcomeMessage);
  }, []);

  // Check for new subscribers periodically
  const checkForNewSubscribers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?limit=100`);
      const result = await response.json();
      
      if (!result.ok) {
        console.error('Telegram API error:', result);
        return [];
      }

      const currentSubscribers = loadSubscribers();
      const subscriberMap = new Map(currentSubscribers.map(sub => [sub.id, sub]));
      let newSubscribers = [];

      if (result.result && Array.isArray(result.result)) {
        result.result.forEach(update => {
          if (update.message && update.message.text === '/start') {
            const chat = update.message.chat;
            
            if (!subscriberMap.has(chat.id)) {
              const newSub = {
                id: chat.id,
                firstName: chat.first_name,
                username: chat.username,
                type: chat.type,
                subscribedAt: new Date().toISOString()
              };
              
              subscriberMap.set(chat.id, newSub);
              newSubscribers.push(newSub);
              
              // Send welcome message
              sendWelcomeMessage(chat.id);
            }
          }
        });
      }

      if (newSubscribers.length > 0) {
        const allSubscribers = Array.from(subscriberMap.values());
        saveSubscribers(allSubscribers);
        console.log(`🎉 Found ${newSubscribers.length} new subscribers`);
      }

      return newSubscribers;
    } catch (error) {
      console.error("Error checking for new subscribers:", error);
      return [];
    } finally {
      setLoading(false);
    }
  }, [loadSubscribers, saveSubscribers, sendWelcomeMessage]);

  // Send message to a single chat
  const sendMessage = useCallback(async (chatId, text, parseMode = "HTML") => {
    try {
      const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: parseMode,
          disable_web_page_preview: true
        })
      });

      const result = await response.json();
      
      if (!result.ok) {
        if (result.error_code === 403) {
          // User blocked the bot, remove them
          removeSubscriber(chatId);
        }
        return { success: false, error: result.description };
      }
      
      return { success: true };
    } catch (error) {
      console.error(`Error sending to ${chatId}:`, error);
      return { success: false, error: error.message };
    }
  }, []);

  const removeSubscriber = useCallback((chatId) => {
    const currentSubscribers = loadSubscribers();
    const updated = currentSubscribers.filter(sub => sub.id !== chatId);
    saveSubscribers(updated);
    return updated;
  }, [loadSubscribers, saveSubscribers]);

  // Get subscriber count
  const getSubscriberCount = useCallback(() => {
    return subscribers.length;
  }, [subscribers]);

  // Format COMPLETE bet details for Telegram
  const formatBetDetails = (betData) => {
    if (!betData.outcomes) return 'No outcome data available';
    
    const outcomes = Object.values(betData.outcomes);
    if (outcomes.length === 0) return 'No outcomes available';
    
    let details = '';
    
    outcomes.forEach((outcome) => {
      details += `• <b>${outcome.name || outcome.outcome_target || 'Unknown'}</b>\n`;
      details += `  Odds: <b>${outcome.odds || 'N/A'}</b>\n`;
      if (outcome.outcome_line) {
        details += `  Line: <b>${outcome.outcome_line}</b>\n`;
      }
      if (outcome.outcome_name) {
        details += `  Market: ${outcome.outcome_name}\n`;
      }
      details += '\n';
    });
    
    return details || 'No valid outcome data';
  };

  // Send COMPLETE new bet to all subscribers
  const sendNewBetToSubscribers = useCallback(async (betData) => {
    try {
      await checkForNewSubscribers();
      const subscribers = loadSubscribers();
      
      if (subscribers.length === 0) {
        console.log("No subscribers to notify");
        return { success: false, message: "No subscribers found" };
      }

      const betDetails = formatBetDetails(betData);
      
      const message = `🎯 <b>NEW BET ADDED</b>\n\n` +
        `<b>Game:</b> ${betData.gameName || 'N/A'}\n` +
        `<b>Sport:</b> ${betData.sport || 'N/A'}\n` +
        `<b>Sportsbook:</b> ${betData.sportsbook || 'N/A'}\n` +
        `<b>Market:</b> ${betData.market || 'N/A'}\n\n` +
        `<b>Bet Details:</b>\n${betDetails}\n` +
        `<b>Time:</b> ${new Date().toLocaleString()}\n\n` +
        `🔔 <i>Tracking odds changes...</i>`;

      let successCount = 0;
      let errorCount = 0;

      for (const [index, subscriber] of subscribers.entries()) {
        if (index > 0) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        const result = await sendMessage(subscriber.id, message);
        
        if (result.success) {
          successCount++;
        } else {
          errorCount++;
        }
      }

      console.log(`✅ Sent new bet to ${successCount} subscribers`);
      return { 
        success: successCount > 0,
        message: `Sent to ${successCount}/${subscribers.length} subscribers`
      };
    } catch (error) {
      console.error('Error sending new bet notification:', error);
      return { success: false, message: error.message };
    }
  }, [checkForNewSubscribers, loadSubscribers, sendMessage]);

  const sendLineUpdateToSubscribers = useCallback(async (currentBet, previousBet) => {
  try {
    await checkForNewSubscribers();
    const subscribers = loadSubscribers();

    if (subscribers.length === 0) {
      return { success: false, message: "No subscribers found" };
    }

    // Collect all outcomes to display, regardless of changes
    const changes = [];

    if (currentBet.outcomes) {
      Object.keys(currentBet.outcomes).forEach(key => {
        const currentOutcome = currentBet.outcomes[key];
        const previousOutcome = previousBet?.outcomes?.[key] || {};

        changes.push({
          name: currentOutcome.name || currentOutcome.outcome_target || key,
          previousOdds: previousOutcome.odds || 'N/A',
          currentOdds: currentOutcome.odds || 'N/A',
          previousLine: previousOutcome.outcome_line || '-',
          currentLine: currentOutcome.outcome_line || '-',
          change: currentOutcome.change || 0,
          market: currentOutcome.outcome_name || 'N/A'
        });
      });
    }

    let changeText = '';
    changes.forEach(change => {
      const changeEmoji = change.change > 0 ? '📈' : change.change < 0 ? '📉' : '➡️';
      const changePercent = change.change > 0 ? `+${change.change.toFixed(1)}%` :
                          change.change < 0 ? `${change.change.toFixed(1)}%` : 'No change';

      changeText += `${changeEmoji} <b>${change.name}</b>\n`;
      changeText += `   Odds: ${change.previousOdds} → <b>${change.currentOdds}</b> (${changePercent})\n`;
      changeText += `   Line: ${change.previousLine} → <b>${change.currentLine}</b>\n`;
      changeText += `   Market: ${change.market}\n\n`;
    });

    const message = `📊 <b>LINE UPDATE</b>\n\n` +
      `<b>Game:</b> ${currentBet.gameName || 'N/A'}\n` +
      `<b>Sport:</b> ${currentBet.sport || 'N/A'}\n` +
      `<b>Sportsbook:</b> ${currentBet.sportsbook || 'N/A'}\n` +
      `<b>Market:</b> ${currentBet.market || 'N/A'}\n\n` +
      `<b>Changes:</b>\n${changeText}\n` +
      `<b>Time:</b> ${new Date().toLocaleString()}`;

    let successCount = 0;
    for (const [index, subscriber] of subscribers.entries()) {
      if (index > 0) await new Promise(resolve => setTimeout(resolve, 100));
      const result = await sendMessage(subscriber.id, message);
      if (result.success) successCount++;
    }

    console.log(`✅ Sent line update to ${successCount} subscribers`);
    return { 
      success: successCount > 0,
      message: `Line update sent to ${successCount}/${subscribers.length} subscribers`
    };
  } catch (error) {
    console.error('Error sending line update:', error);
    return { success: false, message: error.message };
  }
}, [checkForNewSubscribers, loadSubscribers, sendMessage]);


  return {
    sendNewBetToSubscribers,
    sendLineUpdateToSubscribers,
    getBotLink,
    checkForNewSubscribers,
    getSubscriberCount,
    subscribers,
    loading
  };
};