import React from 'react';
import { useTheme } from 'styled-components';
import { Button } from '../styles/dashboard';

const TelegramSettings = ({ 
  telegramConfig, 
  onUpdateConfig, 
  onTestConnection, 
  onSendTest, 
  onClose 
}) => {
  const theme = useTheme();

  const handleSendTest = async () => {
    const testBet = {
      sport: "TEST",
      game: "Test Team A vs Test Team B",
      market: "Moneyline",
      side: "Home",
      line: "-150",
      price: "+100",
      sportsbook: "TestBook"
    };
    await onSendTest(testBet);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: theme.background,
        padding: '2rem',
        borderRadius: '8px',
        minWidth: '500px',
        maxWidth: '90vw',
        border: `1px solid ${theme.border}`,
        maxHeight: '80vh',
        overflowY: 'auto'
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: theme.text }}>
          🔔 Telegram Notifications
        </h3>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            color: theme.text,
            marginBottom: '1rem'
          }}>
            <input
              type="checkbox"
              checked={telegramConfig.enabled}
              onChange={(e) => onUpdateConfig('enabled', e.target.checked)}
            />
            Enable Telegram Notifications
          </label>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem',
              color: theme.text,
              fontWeight: 'bold'
            }}>
              Bot Token:
            </label>
            <input
              type="text"
              value={telegramConfig.botToken}
              onChange={(e) => onUpdateConfig('botToken', e.target.value)}
              placeholder="123456789:ABCdefGHIjklMnOprSTUvWxyz"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: `1px solid ${theme.border}`,
                borderRadius: '4px',
                background: theme.cardBackground,
                color: theme.text
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem',
              color: theme.text,
              fontWeight: 'bold'
            }}>
              Chat ID:
            </label>
            <input
              type="text"
              value={telegramConfig.chatId}
              onChange={(e) => onUpdateConfig('chatId', e.target.value)}
              placeholder="123456789"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: `1px solid ${theme.border}`,
                borderRadius: '4px',
                background: theme.cardBackground,
                color: theme.text
              }}
            />
          </div>

          <button
            onClick={onTestConnection}
            style={{
              padding: '0.75rem 1.5rem',
              background: theme.primary,
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              width: '100%',
              marginBottom: '0.5rem'
            }}
          >
            Test Connection & Auto-Fill Chat ID
          </button>

          <button
            onClick={handleSendTest}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              width: '100%',
              marginBottom: '1rem'
            }}
          >
            Send Test Notification
          </button>
        </div>

        <div style={{ 
          background: theme.cardBackground, 
          padding: '1rem', 
          borderRadius: '4px',
          marginBottom: '1.5rem',
          fontSize: '0.875rem',
          border: `1px solid ${theme.border}`
        }}>
          <h4 style={{ 
            margin: '0 0 0.5rem 0', 
            color: theme.text,
            fontSize: '0.9rem'
          }}>
            📋 Setup Instructions:
          </h4>
          <ol style={{ 
            margin: 0, 
            paddingLeft: '1rem',
            color: theme.textSecondary,
            lineHeight: '1.5'
          }}>
            <li>Message @BotFather on Telegram and use /newbot command</li>
            <li>Copy the bot token and paste it above</li>
            <li>Click "Test Connection" - it will auto-fill your Chat ID</li>
            <li>Send a test notification to verify everything works</li>
            <li>Save settings and add bets - notifications will be sent automatically!</li>
          </ol>
        </div>

        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          justifyContent: 'flex-end'
        }}>
          <Button onClick={onClose}>
            Save & Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TelegramSettings;