// server.js — UPDATED VERSION WITH DATE FILTERING
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import fetch from "node-fetch";
import WebSocket from "ws";
import dotenv from "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();


const path = require("path");

// Serve React frontend
app.use(express.static(path.join(__dirname, "client", "build")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "client", "build", "index.html"));
});

const app = express();
const server = createServer(app);

// Middleware
app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], credentials: true }));
app.use(express.json());

// Serve static files
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
}

// Socket.IO
const io = new Server(server, {
  cors: { origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], credentials: true }
});

// Constants
const API_KEY = process.env.SPRO_API_KEY;
const WS_URI = `wss://spro.agency/api?key=${API_KEY}`;
const CACHE_FILE = path.join(__dirname, 'gameCache.json');
const TRACKED_BETS_FILE = path.join(__dirname, 'tracked_bets.json');

// Sports and Sportsbook Filters
const SUBSCRIBED_SPORTS = ["NBA", "NFL", "MLB", "NHL", "UFC", "EPL"];
const SUBSCRIBED_SPORTSBOOKS = ['fanduel', 'draftkings'];

// Cache with 200 item limit
let gameCache = new Map();

// Debug logging (reduced)
let updateLog = [];
const MAX_LOG_ENTRIES = 50;

function logUpdate(update) {
  updateLog.unshift({
    timestamp: new Date().toISOString(),
    ...update
  });
  
  if (updateLog.length > MAX_LOG_ENTRIES) {
    updateLog = updateLog.slice(0, MAX_LOG_ENTRIES);
  }
}

function loadCache() {
  if (fs.existsSync(CACHE_FILE)) {
    try {
      const entries = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
      // Only load up to 200 items
      const limitedEntries = entries.slice(0, 200);
      gameCache = new Map(limitedEntries);
      console.log(`📂 Loaded ${gameCache.size} games from cache`);
    } catch (err) {
      console.error("❌ Failed to load cache:", err);
    }
  }
}

function saveCache() {
  try {
    // Only save up to 200 items
    const entries = Array.from(gameCache.entries()).slice(0, 200);
    fs.writeFileSync(CACHE_FILE, JSON.stringify(entries, null, 2));
  } catch (err) {
    console.error("❌ Failed to save cache:", err);
  }
}

// Auto-save every 30 seconds
setInterval(() => {
  saveCache();
  cleanupOldRecords();
}, 30000);
loadCache();

// ===== NEW: DATE FILTERING FUNCTIONS =====
function parseGameTime(gameData) {
  try {
    // Try to get from info.when first
    if (gameData.info?.when) {
      // Format: "2025-12-09, 08:30 PM"
      const [datePart, timePart] = gameData.info.when.split(', ');
      if (datePart && timePart) {
        // Parse the date and time
        const [year, month, day] = datePart.split('-').map(Number);
        const timeMatch = timePart.match(/(\d+):(\d+) (AM|PM)/i);
        if (timeMatch) {
          let [_, hours, minutes, period] = timeMatch;
          hours = parseInt(hours);
          minutes = parseInt(minutes);
          
          // Convert to 24-hour format
          if (period.toUpperCase() === 'PM' && hours < 12) {
            hours += 12;
          } else if (period.toUpperCase() === 'AM' && hours === 12) {
            hours = 0;
          }
          
          return new Date(year, month - 1, day, hours, minutes);
        }
      }
    }
    
    // Try to parse from game string (e.g., "toronto raptors vs new york knicks, 2025-12-09, 08")
    const gameString = gameData.info?.game || gameData.game;
    if (gameString) {
      const parts = gameString.split(', ');
      if (parts.length >= 3) {
        const dateStr = parts[parts.length - 2];
        const hourStr = parts[parts.length - 1];
        const [year, month, day] = dateStr.split('-').map(Number);
        const hour = parseInt(hourStr);
        return new Date(year, month - 1, day, hour, 0);
      }
    }
    
    // If we can't parse, return null
    return null;
  } catch (error) {
    console.error("Error parsing game time:", error);
    return null;
  }
}

function isGameInFuture(gameData) {
  const gameTime = parseGameTime(gameData);
  if (!gameTime) return false; // Skip if we can't parse time
  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  // Check if game is today or in the future
  return gameTime >= today;
}

function filterFutureGames(games) {
  if (!Array.isArray(games)) return [];
  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  return games.filter(gameData => {
    const gameTime = parseGameTime(gameData);
    if (!gameTime) return false; // Skip if we can't parse time
    return gameTime >= today; // Keep if today or in the future
  });
}
// ===== END DATE FILTERING FUNCTIONS =====

// Cache Helpers
function getGameKey(data) {
  if (!data) return 'invalid_data';
  const sportsbook = (data.sportsbook || '').toLowerCase().trim();
  const sport = (data.sport || '').toLowerCase().trim();
  const gameId = (data.info?.id || data.game || data.id || '').toString().toLowerCase().trim();
  return `${sportsbook}_${sport}_${gameId}`;
}

function getGameName(data) {
  if (!data) return 'Unknown game';
  
  if (data.info?.name) return data.info.name;
  
  if (data.outcomes) {
    const teams = [];
    for (const key in data.outcomes) {
      if (data.outcomes[key]?.name) {
        teams.push(data.outcomes[key].name);
      }
    }
    if (teams.length > 0) return teams.join(' vs ');
  }
  
  if (data.home_team && data.away_team) return `${data.away_team} vs ${data.home_team}`;
  if (data.participants?.length >= 2) return data.participants.map(p => p.name).join(' vs ');
  if (data.name) return data.name;
  
  return 'Unknown game';
}

// Enhanced filter function to check sports and sportsbooks
function shouldProcessGame(data) {
  if (!data) return false;
  
  const sportsbook = (data.sportsbook || '').toLowerCase().trim();
  const sport = (data.sport || '').toUpperCase().trim();
  
  // Check if sportsbook is in our subscribed list
  const isSubscribedSportsbook = SUBSCRIBED_SPORTSBOOKS.some(sub => 
    sportsbook.includes(sub.toLowerCase())
  );
  
  // Check if sport is in our subscribed list
  const isSubscribedSport = SUBSCRIBED_SPORTS.includes(sport);
  
  return isSubscribedSportsbook && isSubscribedSport;
}

// Odds Conversion and Change Calculation Functions
function convertAmericanToDecimal(americanOdds) {
  if (!americanOdds) return null;
  
  const odds = parseInt(americanOdds);
  if (isNaN(odds)) return null;
  
  if (odds > 0) {
    return (odds / 100) + 1;
  } else {
    return (100 / Math.abs(odds)) + 1;
  }
}

function calculatePercentageChange(oldOdds, newOdds) {
  if (!oldOdds || !newOdds) return null;
  
  const oldDecimal = convertAmericanToDecimal(oldOdds);
  const newDecimal = convertAmericanToDecimal(newOdds);
  
  if (!oldDecimal || !newDecimal) return null;
  
  // Calculate percentage change: ((new - old) / old) * 100
  const change = ((newDecimal - oldDecimal) / oldDecimal) * 100;
  
  // Round to 1 decimal place
  return Math.round(change * 10) / 10;
}

function formatChangePercentage(change) {
  if (change === null || change === undefined) return null;
  return change > 0 ? `+${change}%` : `${change}%`;
}

// Enhanced updateCache function with filtering
function updateCache(data, messageType = 'unknown') {
  if (!data) return;
  
  // Filter games by sportsbook and sport
  if (!shouldProcessGame(data)) {
    const sportsbook = (data.sportsbook || 'unknown').toLowerCase();
    const sport = (data.sport || 'unknown').toUpperCase();
    console.log(`🚫 Filtered out: ${sportsbook} - ${sport} - ${getGameName(data)}`);
    return;
  }
  
  // ===== NEW: FILTER OUT PAST GAMES =====
  if (!isGameInFuture(data)) {
    const gameTime = parseGameTime(data);
    const gameName = getGameName(data);
    console.log(`📅 Past game filtered out: ${gameName} (${gameTime ? gameTime.toISOString() : 'unknown time'})`);
    return;
  }
  // ===== END DATE FILTERING =====
  
  const gameKey = getGameKey(data);
  const gameName = getGameName(data);
  
  // Get existing game data if it exists
  const existingGame = gameCache.get(gameKey);
  
  if (existingGame && data.outcomes) {
    // Merge outcomes - preserve existing outcomes and update with new ones
    const mergedOutcomes = { ...existingGame.data.outcomes };
    
    for (const [outcomeKey, newOutcome] of Object.entries(data.outcomes)) {
      if (newOutcome) {
        mergedOutcomes[outcomeKey] = { 
          ...(mergedOutcomes[outcomeKey] || {}), 
          ...newOutcome 
        };
      }
    }
    
    // Update the data with merged outcomes
    const updatedData = {
      ...existingGame.data,
      ...data,
      outcomes: mergedOutcomes
    };
    
    gameCache.set(gameKey, { 
      data: updatedData, 
      timestamp: Date.now(), 
      messageType 
    });
    
  } else {
    // No existing game or no outcomes to merge, just set the new data
    gameCache.set(gameKey, { data, timestamp: Date.now(), messageType });
  }
  
  // STRICT 200 ITEM LIMIT - remove oldest items if over limit
  if (gameCache.size > 200) {
    const iterator = gameCache.keys();
    while (gameCache.size > 200) {
      const oldestKey = iterator.next().value;
      gameCache.delete(oldestKey);
    }
  }
}

// Cleanup old records from JSON files
function cleanupOldRecords() {
  try {
    const now = Date.now();
    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    
    // Clean game cache (older than 1 day)
    let cleanedCount = 0;
    for (const [key, value] of gameCache.entries()) {
      if (now - value.timestamp > ONE_DAY_MS) {
        gameCache.delete(key);
        cleanedCount++;
      }
    }
    
    // Clean tracked bets (older than 7 days)
    if (fs.existsSync(TRACKED_BETS_FILE)) {
      const trackedBets = JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8'));
      const originalLength = trackedBets.length;
      const SEVEN_DAYS_MS = 7 * ONE_DAY_MS;
      
      const updatedBets = trackedBets.filter(bet => {
        const betTimestamp = new Date(bet.timestamp || bet.lastUpdated).getTime();
        return now - betTimestamp <= SEVEN_DAYS_MS;
      });
      
      if (updatedBets.length < originalLength) {
        fs.writeFileSync(TRACKED_BETS_FILE, JSON.stringify(updatedBets, null, 2));
      }
    }
  } catch (error) {
    console.error('Error cleaning old records:', error);
  }
}

// Enhanced Tracked Bets Management - IMMEDIATE updates (NO DEBOUNCE)
function updateTrackedBets(updatedGame) {
  try {
    const universalId = updatedGame.universal_game_id || updatedGame.info?.universal_id;
    if (!universalId || !updatedGame.outcomes) return;

    // PROCESS IMMEDIATELY - no debounce timer
    processTrackedBetUpdate(updatedGame, universalId);

  } catch (error) {
    console.error('Error in updateTrackedBets:', error);
  }
}

// Optimized processTrackedBetUpdate with change percentage calculation
function processTrackedBetUpdate(updatedGame, universalId) {
  try {
    if (!fs.existsSync(TRACKED_BETS_FILE)) return;
    
    const trackedBets = JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8'));
    const matchingBets = trackedBets.filter(bet => bet.universalId === universalId);
    
    if (matchingBets.length === 0) return;

    let updatesCount = 0;
    let totalOutcomeUpdates = 0;
    
    const updatedBets = trackedBets.map(bet => {
      if (bet.universalId === universalId) {
        const gameName = getGameName(updatedGame);
        
        // Only update existing outcomes, don't add new ones
        const updatedOutcomes = { ...bet.outcomes };
        let outcomeUpdates = 0;
        
        for (const [outcomeKey, newOutcome] of Object.entries(updatedGame.outcomes)) {
          // Only update if the outcome already exists in the tracked bet
          if (updatedOutcomes[outcomeKey] && newOutcome) {
            const oldOdds = updatedOutcomes[outcomeKey]?.odds;
            const newOdds = newOutcome.odds;
            const oldLine = updatedOutcomes[outcomeKey]?.outcome_line;
            const newLine = newOutcome.outcome_line;
            
            const oddsChanged = oldOdds !== newOdds;
            const lineChanged = oldLine !== newLine;
            
            if (oddsChanged || lineChanged) {
              outcomeUpdates++;
              
              // Calculate percentage change
              const changePercentage = calculatePercentageChange(oldOdds, newOdds);
              const changeDisplay = formatChangePercentage(changePercentage);
              
              console.log(`📈 IMMEDIATE UPDATE: ${gameName} - ${outcomeKey}`, {
                odds: `${oldOdds} → ${newOdds}`,
                line: `${oldLine} → ${newLine}`,
                change: changeDisplay,
                timestamp: new Date().toISOString()
              });
              
              // Update outcome with change field
              updatedOutcomes[outcomeKey] = {
                ...updatedOutcomes[outcomeKey],
                ...newOutcome,
                change: changePercentage // Store the raw number for calculations
              };
            }
          }
        }
        
        if (outcomeUpdates > 0) {
          updatesCount++;
          totalOutcomeUpdates += outcomeUpdates;
          
          return { 
            ...bet, 
            outcomes: updatedOutcomes, 
            lastUpdated: new Date().toISOString(),
            lastLineUpdate: new Date().toISOString()
          };
        }
      }
      return bet;
    });

    if (updatesCount > 0) {
      fs.writeFileSync(TRACKED_BETS_FILE, JSON.stringify(updatedBets, null, 2));
      io.emit("tracked_bets_updated", { 
        universalId, 
        timestamp: new Date().toISOString(),
        updatesCount,
        outcomeUpdates: totalOutcomeUpdates
      });
      console.log(`✅ IMMEDIATE: Updated ${updatesCount} tracked bets with ${totalOutcomeUpdates} outcome changes`);
    }
    
  } catch (error) {
    console.error('Error in processTrackedBetUpdate:', error);
  }
}

// Tracked Bets API
app.post('/api/tracked-bets', (req, res) => {
  try {
    // Add change field to each outcome when creating a new tracked bet
    const outcomesWithChange = {};
    if (req.body.outcomes) {
      for (const [outcomeKey, outcome] of Object.entries(req.body.outcomes)) {
        outcomesWithChange[outcomeKey] = {
          ...outcome,
          change: 0 // Initial change is 0%
        };
      }
    }
    
    const newBet = { 
      ...req.body,
      outcomes: outcomesWithChange,
      id: Date.now(), 
      timestamp: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };
    
    const trackedBets = fs.existsSync(TRACKED_BETS_FILE) ? 
      JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8')) : [];
    
    trackedBets.push(newBet);
    fs.writeFileSync(TRACKED_BETS_FILE, JSON.stringify(trackedBets, null, 2));
    
    io.emit('tracked_bet_added', { betId: newBet.id, gameName: newBet.gameName });
    console.log(`✅ New tracked bet: ${newBet.gameName}`);
    res.status(201).json({ success: true, betId: newBet.id });
  } catch (error) {
    console.error('Error adding tracked bet:', error);
    res.status(500).json({ error: 'Failed to save tracked bet' });
  }
});

app.get('/api/tracked-bets', (req, res) => {
  try {
    const bets = fs.existsSync(TRACKED_BETS_FILE) ? 
      JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8')) : [];
    res.json(bets);
  } catch (error) {
    console.error('Error reading tracked bets:', error);
    res.status(500).json({ error: 'Failed to read tracked bets' });
  }
});

app.delete('/api/tracked-bets/:id', (req, res) => {
  try {
    const betId = parseInt(req.params.id);
    const trackedBets = JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8'));
    const betToDelete = trackedBets.find(bet => bet.id === betId);
    const filteredBets = trackedBets.filter(bet => bet.id !== betId);
    
    fs.writeFileSync(TRACKED_BETS_FILE, JSON.stringify(filteredBets, null, 2));
    io.emit('tracked_bet_deleted', { betId });
    console.log(`🗑️ Deleted tracked bet: ${betToDelete?.gameName || 'Unknown'} (ID: ${betId})`);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting tracked bet:', error);
    res.status(500).json({ error: 'Failed to delete tracked bet' });
  }
});

// Debug API Endpoints
app.get('/api/debug/odds-comparison', (req, res) => {
  try {
    const trackedBets = fs.existsSync(TRACKED_BETS_FILE) ? 
      JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8')) : [];
    
    const comparisons = [];
    
    for (const bet of trackedBets) {
      // Find current game data from cache
      let currentGame = null;
      for (const [key, value] of gameCache.entries()) {
        const gameUniversalId = value.data.universal_game_id || value.data.info?.universal_id;
        if (gameUniversalId === bet.universalId) {
          currentGame = value.data;
          break;
        }
      }
      
      const comparison = {
        gameName: bet.gameName,
        universalId: bet.universalId,
        lastUpdated: bet.lastUpdated,
        lastLineUpdate: bet.lastLineUpdate,
        hasCurrentData: !!currentGame,
        outcomes: {}
      };
      
      // Compare each outcome
      if (bet.outcomes && currentGame?.outcomes) {
        for (const [outcomeKey, trackedOutcome] of Object.entries(bet.outcomes)) {
          const currentOutcome = currentGame.outcomes[outcomeKey];
          comparison.outcomes[outcomeKey] = {
            tracked: {
              odds: trackedOutcome?.odds,
              line: trackedOutcome?.outcome_line,
              change: trackedOutcome?.change
            },
            current: {
              odds: currentOutcome?.odds,
              line: currentOutcome?.outcome_line,
            },
            oddsMatch: trackedOutcome?.odds === currentOutcome?.odds,
            lineMatch: trackedOutcome?.outcome_line === currentOutcome?.outcome_line,
          };
        }
      }
      
      comparisons.push(comparison);
    }
    
    res.json({
      success: true,
      totalTrackedBets: trackedBets.length,
      comparisons
    });
    
  } catch (error) {
    console.error('Error in odds comparison:', error);
    res.status(500).json({ error: 'Failed to compare odds' });
  }
});

app.get('/api/debug/update-log', (req, res) => {
  res.json({
    success: true,
    logCount: updateLog.length,
    updates: updateLog
  });
});

app.get('/api/debug/system-status', (req, res) => {
  const now = new Date();
  const futureGames = Array.from(gameCache.values()).filter(game => 
    isGameInFuture(game.data)
  );
  
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    today: now.toISOString().split('T')[0],
    filters: {
      sports: SUBSCRIBED_SPORTS,
      sportsbooks: SUBSCRIBED_SPORTSBOOKS
    },
    gameCache: {
      size: gameCache.size,
      futureGames: futureGames.length,
      maxSize: 200
    },
    trackedBets: {
      count: fs.existsSync(TRACKED_BETS_FILE) ? 
        JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8')).length : 0
    },
    updateMethod: "IMMEDIATE",
    performance: "Real-time updates"
  });
});

app.get('/api/debug/manual-verify/:universalId', (req, res) => {
  try {
    const { universalId } = req.params;
    
    // Get tracked bet
    const trackedBets = fs.existsSync(TRACKED_BETS_FILE) ? 
      JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8')) : [];
    
    const trackedBet = trackedBets.find(bet => bet.universalId === universalId);
    
    if (!trackedBet) {
      return res.status(404).json({ error: 'Tracked bet not found' });
    }
    
    // Find current game data
    let currentGame = null;
    for (const [key, value] of gameCache.entries()) {
      const gameUniversalId = value.data.universal_game_id || value.data.info?.universal_id;
      if (gameUniversalId === universalId) {
        currentGame = value.data;
        break;
      }
    }
    
    res.json({
      success: true,
      game: trackedBet.gameName,
      universalId,
      trackedBet: {
        outcomes: trackedBet.outcomes,
        lastUpdate: trackedBet.lastLineUpdate
      },
      currentGame: currentGame ? {
        outcomes: currentGame.outcomes,
        lastUpdate: 'From game cache'
      } : null
    });
    
  } catch (error) {
    console.error('Error in manual verify:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

app.get('/api/debug/check-universal-id/:universalId', (req, res) => {
  try {
    const { universalId } = req.params;
    
    if (!fs.existsSync(TRACKED_BETS_FILE)) {
      return res.json({ error: 'No tracked_bets.json file' });
    }
    
    const trackedBets = JSON.parse(fs.readFileSync(TRACKED_BETS_FILE, 'utf8'));
    const matchingBet = trackedBets.find(bet => bet.universalId === universalId);
    
    // Also check game cache for this universalId
    let gameCacheMatch = null;
    for (const [key, value] of gameCache.entries()) {
      const gameUniversalId = value.data.universal_game_id || value.data.info?.universal_id;
      if (gameUniversalId === universalId) {
        gameCacheMatch = value.data;
        break;
      }
    }
    
    res.json({
      universalId,
      existsInTrackedBets: !!matchingBet,
      existsInGameCache: !!gameCacheMatch,
      trackedBet: matchingBet ? {
        gameName: matchingBet.gameName,
        outcomesCount: Object.keys(matchingBet.outcomes || {}).length,
        outcomeKeys: Object.keys(matchingBet.outcomes || {})
      } : null,
      gameCache: gameCacheMatch ? {
        gameName: getGameName(gameCacheMatch),
        outcomesCount: Object.keys(gameCacheMatch.outcomes || {}).length,
        outcomeKeys: Object.keys(gameCacheMatch.outcomes || {}).slice(0, 10)
      } : null
    });
    
  } catch (error) {
    console.error('Error in check-universal-id:', error);
    res.status(500).json({ error: 'Diagnostic failed' });
  }
});

// Spro WebSocket Connection with sportsbook filters
function connectToSpro() {
  const ws = new WebSocket(WS_URI);

  ws.on("open", () => {
    console.log("✅ Connected to Spro API");
    console.log(`🎯 Subscribed to: ${SUBSCRIBED_SPORTS.join(', ')}`);
    console.log(`🏦 Sportsbooks: ${SUBSCRIBED_SPORTSBOOKS.join(', ')}`);
    console.log(`📅 Date filtering: Enabled (today and future games only)`);
    io.emit("spro_connection", { connected: true });
  });

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data);
      
      // Reduced logging - only log important message types
      const importantActions = ["line_update", "game_update", "initial_state"];
      if (importantActions.includes(msg.action)) {
        const gameName = getGameName(msg.data);
        const sportsbook = (msg.data?.sportsbook || 'unknown').toLowerCase();
        console.log(`📨 ${msg.action}: ${sportsbook} - ${gameName}`);
      }

      io.emit(msg.action, msg);

      switch (msg.action) {
        case "socket_connected":
          // Subscribe with both sports and sportsbook filters
          ws.send(JSON.stringify({
            action: "subscribe",
            filters: { 
              sports: SUBSCRIBED_SPORTS,
              sportsbooks: SUBSCRIBED_SPORTSBOOKS
            }
          }));
          break;
        case "initial_state":
          if (Array.isArray(msg.data)) {
            console.log(`📥 Received ${msg.data.length} games in initial state`);
            
            // Filter out past games before processing
            const futureGames = filterFutureGames(msg.data);
            console.log(`📅 After date filtering: ${futureGames.length} future games`);
            
            futureGames.forEach(game => updateCache(game, msg.action));
            console.log(`📊 After all filtering: ${gameCache.size} games in cache`);
          } else if (msg.data && typeof msg.data === 'object') {
            if (msg.data.games && Array.isArray(msg.data.games)) {
              console.log(`📥 Processing ${msg.data.games.length} games from data.games`);
              
              // Filter out past games before processing
              const futureGames = filterFutureGames(msg.data.games);
              console.log(`📅 After date filtering: ${futureGames.length} future games`);
              
              futureGames.forEach(game => updateCache(game, msg.action));
              console.log(`📊 After all filtering: ${gameCache.size} games in cache`);
            } else {
              // Single game - check if it's in the future
              if (isGameInFuture(msg.data)) {
                updateCache(msg.data, msg.action);
              } else {
                console.log(`📅 Past game filtered out in initial state: ${getGameName(msg.data)}`);
              }
            }
          }
          break;
        case "game_update":
          // Only update if game is in the future
          if (isGameInFuture(msg.data)) {
            updateCache(msg.data, msg.action);
          } else {
            console.log(`📅 Past game filtered out in game_update: ${getGameName(msg.data)}`);
          }
          break;
        case "line_update":
            const lineUpdateGameName = getGameName(msg.data);
            const outcomes = msg.data?.outcomes || {};
            const outcomeKeys = Object.keys(outcomes);
            const outcomesCount = outcomeKeys.length;

            console.log(`📈 Line update: ${lineUpdateGameName} with ${outcomesCount} outcomes`);

            if (outcomesCount > 0) {
              outcomeKeys.forEach(key => {
                const outcome = outcomes[key];
                console.log(`   🔑 ${key} | Odds: ${outcome.odds} | Line: ${outcome.outcome_line}`);
              });
            }

            // Update cache and tracked bets (only if game is in the future)
            if (isGameInFuture(msg.data)) {
              updateCache(msg.data, msg.action);
              updateTrackedBets(msg.data);
            } else {
              console.log(`📅 Past game filtered out in line_update: ${lineUpdateGameName}`);
            }
            break;

          case "game_removed":
          const gameKey = getGameKey(msg.data);
          gameCache.delete(gameKey);
          break;
        case "ping":
          ws.send(JSON.stringify({ action: "pong" }));
          break;
      }
    } catch (err) {
      console.error("❌ Failed to parse Spro message:", err);
    }
  });

  ws.on("close", (code, reason) => {
    console.log(`🔌 Spro disconnected, reconnecting in 5s...`);
    io.emit("spro_connection", { connected: false });
    setTimeout(connectToSpro, 5000);
  });

  ws.on("error", (err) => {
    console.error("❌ Spro WebSocket error:", err);
    io.emit("spro_connection", { connected: false, error: err.message });
  });
}

// Socket.IO Events
io.on("connection", (socket) => {
  console.log("👤 Client connected:", socket.id);
  socket.emit("server_connected", { 
    message: "Connected to betting server",
    filters: {
      sports: SUBSCRIBED_SPORTS,
      sportsbooks: SUBSCRIBED_SPORTSBOOKS
    }
  });
  socket.emit("game_cache_snapshot", { 
    data: Array.from(gameCache.entries()).map(([key, value]) => ({ key, ...value }))
  });
  
  socket.on("disconnect", () => {
    console.log("👤 Client disconnected:", socket.id);
  });
});

// API Routes
app.get("/health", (req, res) => {
  const futureGames = Array.from(gameCache.values()).filter(game => 
    isGameInFuture(game.data)
  );
  
  res.json({
    status: "OK",
    sproConnected: true,
    totalGames: gameCache.size,
    futureGames: futureGames.length,
    maxGames: 200,
    connectedClients: io.engine.clientsCount,
    filters: {
      sports: SUBSCRIBED_SPORTS,
      sportsbooks: SUBSCRIBED_SPORTSBOOKS
    },
    dateFiltering: "Enabled (today and future games only)"
  });
});

app.get("/api/game-cache", (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const data = fs.existsSync(CACHE_FILE) ? 
      JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")) : [];
    
    // Filter out past games before sending to client
    const futureData = data.filter(([key, entry]) => {
      const gameTime = parseGameTime(entry.data);
      if (!gameTime) return false;
      return gameTime >= today;
    });
    
    res.json({ 
      success: true, 
      count: futureData.length, 
      totalCount: data.length,
      filteredOut: data.length - futureData.length,
      data: futureData 
    });
  } catch (err) {
    console.error("Error reading game cache:", err);
    res.status(500).json({ error: "Failed to read game cache" });
  }
});

app.get("/api/current-games", (req, res) => {
  // Filter to only show future games
  const futureGames = Array.from(gameCache.values()).filter(game => 
    isGameInFuture(game.data)
  );
  
  res.json({
    success: true,
    count: futureGames.length,
    totalCount: gameCache.size,
    maxCount: 200,
    filters: {
      sports: SUBSCRIBED_SPORTS,
      sportsbooks: SUBSCRIBED_SPORTSBOOKS
    },
    dateFiltering: "Enabled (today and future games only)",
    data: futureGames.map(e => e.data)
  });
});

// Spro API Proxies
["/api/get_info", "/api/get_games", "/api/get_markets"].forEach(endpoint => {
  app.get(endpoint, async (req, res) => {
    try {
      const response = await fetch(`https://spro.agency${endpoint}?key=${API_KEY}${req._parsedUrl.search || ''}`);
      const data = await response.json();
      res.json(data);
    } catch (err) {
      console.error(`Error fetching from ${endpoint}:`, err);
      res.status(500).json({ error: "Failed to fetch data" });
    }
  });
});

// Start Server
connectToSpro();
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🎯 Sports: ${SUBSCRIBED_SPORTS.join(', ')}`);
  console.log(`🏦 Sportsbooks: ${SUBSCRIBED_SPORTSBOOKS.join(', ')}`);
  console.log(`📅 Date filtering: Enabled (today and future games only)`);
  console.log(`📊 Game cache limit: 200 items`);
  console.log(`⚡ Update method: IMMEDIATE (no debounce)`);
  console.log(`📈 Change tracking: Enabled (percentage calculation)`);
  console.log(`📋 Debug endpoints available at /api/debug/*`);
});