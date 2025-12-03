import React, { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useTelegram } from '../hooks/useTelegram';
import styled from 'styled-components';
import SnackbarAlert from './SnackbarAlert';

const FloatingButton = styled.button`
  position: fixed;
  bottom: 18px;
  right: 18px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #0088cc;
  border: none;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;

  &:hover {
    background: #0077b3;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const SubscriberBadge = styled.div`
  position: absolute;
  top: -3px;
  right: -3px;
  background: #ff4444;
  color: white;
  border-radius: 50%;
  width: 14px;
  height: 14px;
  font-size: 9px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid white;
`;

const TelegramFloatingButton = () => {
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // 🔥 SAME SNACKBAR YOU USE EVERYWHERE
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info"
  });

  const {
    getBotLink,
    getSubscriberCount,
    checkForNewSubscribers,
    loading: telegramLoading
  } = useTelegram();

  useEffect(() => {
    const updateCount = () => setSubscriberCount(getSubscriberCount());
    updateCount();

    const interval = setInterval(async () => {
      try {
        await checkForNewSubscribers();
        updateCount();
      } catch (err) {
        setSnackbar({
          open: true,
          message: "Error checking subscribers.",
          severity: "error"
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [getSubscriberCount, checkForNewSubscribers]);

  const openTelegramApp = (botLink) => {
    const username = botLink.replace('https://t.me/', '').split('?')[0];
    window.location.href = `tg://resolve?domain=${username}`;

    setTimeout(() => {
      window.open(botLink, "_blank");
    }, 400);
  };

  const handleClick = async () => {
    setLoading(true);

    try {
      await checkForNewSubscribers();
      const botLink = getBotLink();

      setSnackbar({
        open: true,
        message: "Opening Telegram…",
        severity: "info"
      });

      openTelegramApp(botLink);
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Could not open Telegram.",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FloatingButton onClick={handleClick} disabled={loading || telegramLoading}>
        <Send size={22} />
        {subscriberCount > 0 && <SubscriberBadge>{subscriberCount}</SubscriberBadge>}
      </FloatingButton>

      {/* 🔥 SAME SNACKBAR YOU ALREADY USE */}
      <SnackbarAlert
        open={snackbar.open}
        severity={snackbar.severity}
        message={snackbar.message}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      />
    </>
  );
};

export default TelegramFloatingButton;
