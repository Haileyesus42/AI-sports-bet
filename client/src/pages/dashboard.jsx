import { useState, useEffect, useCallback, useMemo } from "react";
import BetFilters from "../components/BetFilters";
import BetsTable from "../components/BetsTable";
import TelegramFloatingButton from "../components/TelegramFloatingButton";
import socket from "../utils/socket";
import { useTelegram } from "../hooks/useTelegram";
import {
  Container,
  Content,
  Footer,
  ConnectionStatus,
} from "../styles/dashboard";

// Memoize game processing to prevent recalculations
const processGameData = (key, entry) => {
  const gameData = entry.data || {};
  return {
    key,
    data: gameData,
    timestamp: entry.timestamp,
    messageType: entry.messageType,
    displayName: entry.displayName,
    sportsbook: gameData.sportsbook || key.split("_")[0] || "unknown",
    sport: (gameData.sport || key.split("_")[1] || "unknown").toLowerCase(),
    // Add a stable identifier for comparison
    _checksum: `${key}_${entry.timestamp}_${JSON.stringify(gameData).length}`
  };
};

// Helper to create a stable data structure for comparison
const createGamesMap = (games) => {
  return games.reduce((acc, game) => {
    acc[game.key] = game._checksum;
    return acc;
  }, {});
};

const Dashboard = () => {
  const [allGames, setAllGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [filters, setFilters] = useState({
    sportsbook: "",
    sport: "",
    game: "",
    market: "",
    player: "",
    outcome: ""
  });

  const { sendNewBetToSubscribers } = useTelegram();
  const API_URL = "http://localhost:5000/api/game-cache";

  // Load games with optimized diffing
  const loadAllGames = useCallback(async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) throw new Error(data.error || "Server error");

      const processedGames = data.data.map(([key, entry]) => 
        processGameData(key, entry)
      );

      setAllGames(prev => {
        // Quick length check first (fastest)
        if (prev.length === 0 && processedGames.length === 0) {
          return prev;
        }
        
        // If lengths differ, definitely update
        if (prev.length !== processedGames.length) {
          setLastUpdated(new Date());
          return processedGames;
        }
        
        // Create maps for O(1) lookups instead of O(n²) comparison
        const prevMap = createGamesMap(prev);
        const newMap = createGamesMap(processedGames);
        
        // Check if maps are identical
        const prevKeys = Object.keys(prevMap);
        const newKeys = Object.keys(newMap);
        
        if (prevKeys.length !== newKeys.length) {
          setLastUpdated(new Date());
          return processedGames;
        }
        
        // Check all keys and their checksums
        const hasChanges = newKeys.some(key => 
          !prevMap[key] || prevMap[key] !== newMap[key]
        );
        
        if (!hasChanges) {
          // No changes, return previous array to prevent re-render
          return prev;
        }
        
        setLastUpdated(new Date());
        return processedGames;
      });

      setError(null);
      if (!initialLoadDone) {
        setInitialLoadDone(true);
        setLoading(false);
      }
    } catch (err) {
      console.error("Failed to load games:", err);
      // Only update error state if it's a new error
      setError(prevError => prevError === err.message ? prevError : err.message);
      setConnected(false);
      if (!initialLoadDone) {
        setLoading(false);
      }
    }
  }, [initialLoadDone]);

  // Initial load
  useEffect(() => {
    loadAllGames();
  }, [loadAllGames]);

  // Set up periodic refresh only after initial load
  useEffect(() => {
    if (!initialLoadDone) return;
    
    const interval = setInterval(() => {
      loadAllGames();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [initialLoadDone, loadAllGames]);

  // Socket connection status - debounce connection state changes
  useEffect(() => {
    let connectionTimeout;
    
    const handleConnection = (status) => {
      // Debounce rapid connection changes
      clearTimeout(connectionTimeout);
      connectionTimeout = setTimeout(() => {
        setConnected(status.connected);
        if (status.error) {
          setError(prev => prev === status.error ? prev : status.error);
        }
      }, 500);
    };
    
    socket.on("spro_connection", handleConnection);
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    // Handle real-time bet updates
    const handleNewBet = (newBet) => {
      setAllGames(prev => {
        // Check if this exact bet already exists
        const existingIndex = prev.findIndex(game => game.key === newBet.key);
        
        if (existingIndex >= 0) {
          // Update existing bet if timestamp is newer
          const existing = prev[existingIndex];
          const newTimestamp = newBet.timestamp || newBet.data?.timestamp;
          
          if (newTimestamp && newTimestamp > existing.timestamp) {
            const updated = [...prev];
            updated[existingIndex] = processGameData(newBet.key, {
              data: newBet.data,
              timestamp: newBet.timestamp,
              messageType: newBet.messageType,
              displayName: newBet.displayName
            });
            setLastUpdated(new Date());
            return updated;
          }
          // No update needed
          return prev;
        }
        
        // Add new bet
        const newGame = processGameData(newBet.key, {
          data: newBet.data,
          timestamp: newBet.timestamp,
          messageType: newBet.messageType,
          displayName: newBet.displayName
        });
        
        setLastUpdated(new Date());
        // Add to beginning for newest first
        return [newGame, ...prev];
      });
      
      // Optionally send notification
      if (newBet.data) {
        sendNewBetToSubscribers(newBet.data).catch(console.error);
      }
    };
    
    socket.on("new_bet", handleNewBet);
    socket.on("bet_update", handleNewBet);

    return () => {
      clearTimeout(connectionTimeout);
      socket.off("spro_connection", handleConnection);
      socket.off("connect");
      socket.off("disconnect");
      socket.off("new_bet", handleNewBet);
      socket.off("bet_update", handleNewBet);
    };
  }, [sendNewBetToSubscribers]);

  const handleFilterChange = useCallback((type, value) => {
    setFilters(prev => ({ ...prev, [type]: value }));
  }, []);

  const handleBetSaved = useCallback((betData) => {
    if (betData) {
      sendNewBetToSubscribers(betData).catch(console.error);
    }
  }, [sendNewBetToSubscribers]);

  const formatTimestamp = (ts) => ts ? new Date(ts).toLocaleTimeString() : "Never";

  // Memoize filtered data to prevent BetsTable re-renders
  const filteredGames = useMemo(() => {
    return allGames.filter(game => {
      const { sportsbook, sport, game: gameName, market, player, outcome } = filters;
      
      if (sportsbook && game.sportsbook !== sportsbook) return false;
      if (sport && game.sport !== sport) return false;
      if (gameName && !game.data.game?.includes(gameName)) return false;
      if (market && !game.data.market?.includes(market)) return false;
      if (player && !game.data.player?.includes(player)) return false;
      if (outcome && !game.data.outcome?.includes(outcome)) return false;
      
      return true;
    });
  }, [allGames, filters]);

  return (
    <Container>
      <Content>
        <div style={{ padding: "0.5rem" }}>
          <BetFilters
            allGames={allGames}
            filters={filters}
            onFilterChange={handleFilterChange}
            onBetSaved={handleBetSaved}
          />

          <section style={{ marginTop: "2rem" }}>
            <BetsTable
              favoritesExpanded={true}
              connectionStatus={{ 
                connected, 
                lastConnected: lastUpdated, 
                lastError: error 
              }}
              games={filteredGames}
              loading={loading && !initialLoadDone}
            />
          </section>
        </div>
      </Content>

      <TelegramFloatingButton />

      <Footer>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>SharpTrack v1.0</span>
          <span>
            {allGames.length} games • Last update: {formatTimestamp(lastUpdated)}
          </span>
        </div>
      </Footer>
    </Container>
  );
};

export default Dashboard;