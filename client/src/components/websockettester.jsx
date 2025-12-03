// src/components/WebSocketTester.jsx (temporary)
import { useState, useEffect } from 'react';

export const WebSocketTester = ({ apiKey }) => {
  const [availableGames, setAvailableGames] = useState([]);
  const [loading, setLoading] = useState(false);

  const testGetGames = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://spro.agency/api/get_games?key=${apiKey}`);
      const data = await response.json();
      console.log("🎮 Available games via GET:", data);
      setAvailableGames(Array.isArray(data) ? data : [data]);
    } catch (error) {
      console.error("❌ Error fetching games:", error);
    } finally {
      setLoading(false);
    }
  };

  const testGetMarkets = async () => {
    try {
      const response = await fetch(`https://spro.agency/api/get_markets?key=${apiKey}&sports=NBA,NFL&sportsbooks=draftkings`);
      const data = await response.json();
      console.log("📊 Available markets:", data);
    } catch (error) {
      console.error("❌ Error fetching markets:", error);
    }
  };

  useEffect(() => {
    testGetGames();
  }, [apiKey]);

  return (
    <div style={{ 
      background: '#f3f4f6', 
      padding: '1rem', 
      margin: '1rem 0',
      borderRadius: '8px'
    }}>
      <h3>🔧 WebSocket Connection Tester</h3>
      <button onClick={testGetGames} disabled={loading}>
        {loading ? 'Loading...' : 'Test Get Games API'}
      </button>
      <button onClick={testGetMarkets} style={{ marginLeft: '1rem' }}>
        Test Get Markets
      </button>
      
      <div style={{ marginTop: '1rem' }}>
        <h4>Available Games via GET API:</h4>
        <pre style={{ fontSize: '0.8rem', background: 'white', padding: '0.5rem' }}>
          {JSON.stringify(availableGames, null, 2)}
        </pre>
      </div>
    </div>
  );
};