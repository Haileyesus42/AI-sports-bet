import { useState, useEffect, useRef, useCallback } from "react";
import socket from "../utils/socket";
import {
  FiltersContainer,
  DropdownContainer,
  DropdownButton,
  DropdownMenu,
  DropdownGrid,
  DropdownItem,
  FilterGroup
} from "../styles/BetFilters";
import styled from "styled-components";
import SnackbarAlert from "./SnackbarAlert";

const SmallButton = styled.button`
  background: linear-gradient(90deg, #28a745, #218838);
  color: white;
  border: none;
  padding: 5px 10px;
  font-size: 12px;
  border-radius: 4px;
  cursor: pointer;
  min-width: 70px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const groupHeaderStyle = {
  padding: "8px 16px",
  backgroundColor: "#f0f0f0",
  fontWeight: "600",
  fontSize: "13px",
  color: "#333",
  borderBottom: "1px solid #ddd"
};

export default function BetFilters({ allGames = [], filters = {}, onFilterChange = () => {}, onBetSaved = () => {} }) {
  const [availableGames, setAvailableGames] = useState([]);
  const [availableMarkets, setAvailableMarkets] = useState([]);
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [availableOutcomes, setAvailableOutcomes] = useState([]); // now has stableKey
  const [saving, setSaving] = useState(false);

  const [dropdownOpen, setDropdownOpen] = useState({
    sportsbook: false,
    sport: false,
    game: false,
    market: false,
    player: false,
    outcome: false,
  });

  const dropdownRefs = {
    sportsbook: useRef(null),
    sport: useRef(null),
    game: useRef(null),
    market: useRef(null),
    player: useRef(null),
    outcome: useRef(null)
  };

  const sportsbooks = [
    { value: "fanduel", label: "FanDuel" },
    { value: "draftkings", label: "DraftKings" }
  ];

  const sports = [
    { value: "nba", label: "NBA" },
    { value: "nfl", label: "NFL" },
    { value: "mlb", label: "MLB" },
    { value: "nhl", label: "NHL" },
    { value: "ufc", label: "UFC" },
    { value: "epl", label: "EPL" }
  ];

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });

  // ===== UTILITIES =====
  const formatMarketName = (n = "") =>
    n.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  const isGameLineMarket = (m = "") => {
    const L = m.toLowerCase();
    return ["moneyline", "spread", "total", "team total"].some(k => L.includes(k));
  };

  const isPeriodMarket = (m = "") =>
    !!m && /(half|quarter|\d+(st|nd|rd|th)|3 ?way)/i.test(m.toLowerCase());

  const isPlayerPropMarket = (m = "") => {
    if (!m || isGameLineMarket(m) || isPeriodMarket(m)) return false;
    const L = m.toLowerCase();
    const keys = [
      "points", "rebounds", "assists", "threes", "steals", "blocks",
      "pra", "first basket", "first to score", "last to score",
      "double-double", "triple-double", "goals", "saves", "hits",
      "passing yards", "rushing yards", "receiving yards", "td"
    ];
    return keys.some(k => L.includes(k));
  };

  // ===== CLICK OUTSIDE CLOSE =====
  useEffect(() => {
    const handleClick = (e) => {
      Object.keys(dropdownRefs).forEach(key => {
        const ref = dropdownRefs[key].current;
        if (ref && !ref.contains(e.target)) {
          setDropdownOpen(prev => ({ ...prev, [key]: false }));
        }
      });
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // ===== FILTER HANDLERS =====
  const handleFilterSelect = (type, value) => {
    if (filters[type] !== value) onFilterChange(type, value);
    setDropdownOpen(prev => ({ ...prev, [type]: false }));

    if (type === "sportsbook" || type === "sport") {
      onFilterChange("game", "");
      onFilterChange("market", "");
      onFilterChange("player", "");
      onFilterChange("outcome", "");
    }
    if (type === "game") {
      onFilterChange("market", "");
      onFilterChange("player", "");
      onFilterChange("outcome", "");
    }
    if (type === "market") {
      onFilterChange("player", "");
      onFilterChange("outcome", "");
    }
    if (type === "player") {
      onFilterChange("outcome", "");
    }
  };

  const toggleDropdown = (type) =>
    setDropdownOpen(prev => ({ ...prev, [type]: !prev[type] }));

  const getDisplayValue = (type) => {
    const val = filters[type];
    if (!val) return `Select ${type[0].toUpperCase() + type.slice(1)}`;
    if (type === "sportsbook") return sportsbooks.find(s => s.value === val)?.label || val;
    if (type === "sport") return sports.find(s => s.value === val)?.label || val;
    if (type === "game") return availableGames.find(g => g.key === val)?.name || val;
    if (type === "market") return formatMarketName(val);
    if (type === "player") return val;
    return val;
  };

  // ===== GAMES =====
  useEffect(() => {
    if (filters.sportsbook && filters.sport) {
      const filtered = allGames.filter(
        g => g.sportsbook === filters.sportsbook && g.sport === filters.sport
      );
      const unique = [];
      const seen = new Set();
      filtered.forEach(g => {
        const name = g.displayName || `${g.data.away_team} @ ${g.data.home_team}`;
        if (!seen.has(name)) {
          seen.add(name);
          unique.push({ key: g.key, name });
        }
      });
      setAvailableGames(unique.sort((a, b) => a.name.localeCompare(b.name)));
    } else {
      setAvailableGames([]);
    }
  }, [filters.sportsbook, filters.sport, allGames]);

  // ===== MARKETS =====
  useEffect(() => {
    const game = allGames.find(g => g.key === filters.game);
    if (filters.game && game?.data?.outcomes) {
      const markets = [...new Set(
        Object.values(game.data.outcomes)
          .map(o => o.outcome_name)
          .filter(Boolean)
      )].sort();
      setAvailableMarkets(markets);

      if (filters.market && !markets.includes(filters.market)) {
        onFilterChange("market", "");
        onFilterChange("player", "");
        onFilterChange("outcome", "");
      }
    } else {
      setAvailableMarkets([]);
      onFilterChange("market", "");
      onFilterChange("player", "");
      onFilterChange("outcome", "");
    }
    setAvailablePlayers([]);
  }, [filters.game, allGames, filters.market, onFilterChange]);

  // ===== PLAYERS =====
  useEffect(() => {
    const game = allGames.find(g => g.key === filters.game);
    const market = filters.market;
    if (filters.game && market && isPlayerPropMarket(market) && game?.data?.outcomes) {
      const playerOutcomes = Object.values(game.data.outcomes).filter(
        o => o.outcome_name === market
      );
      const players = [...new Set(
        playerOutcomes
          .map(o => o.outcome_target || o.player_name || o.name)
          .filter(Boolean)
      )]
        .sort()
        .map(name => ({ name }));
      setAvailablePlayers(players);

      const playerNames = players.map(p => p.name);
      if (filters.player && !playerNames.includes(filters.player)) {
        onFilterChange("player", "");
        onFilterChange("outcome", "");
      }
    } else {
      setAvailablePlayers([]);
      if (filters.player) {
        onFilterChange("player", "");
        onFilterChange("outcome", "");
      }
    }
  }, [filters.market, filters.game, allGames, filters.player, onFilterChange]);

  // ===== OUTCOME DISPLAY FORMAT =====
  const formatOutcomeDisplay = (data = {}, market = "") => {
    const player = data.outcome_target || data.player_name || "";
    const line = data.point || data.line || data.outcome_line || "";
    const overUnder = data.outcome_over_under || "";

    if (isGameLineMarket(market) && !overUnder) {
      if (line && line !== "null" && line !== null && line !== "") {
        const numLine = typeof line === 'string' ? parseFloat(line) : line;
        const sign = numLine > 0 ? '+' : '';
        return `${player} ${sign}${line}`;
      } else {
        return player || "Unknown";
      }
    }

    if (overUnder && overUnder !== "null") {
      const side = overUnder === "O" ? "Over" : overUnder === "U" ? "Under" : overUnder;
      if (isPlayerPropMarket(market)) {
        return `${player} - ${side} ${line}`;
      } else {
        return `${player ? player + ' ' : ''}${side} ${line}`.trim();
      }
    }

    if (player && line && line !== "null") {
      return `${player} ${line}`;
    } else if (player) {
      return player;
    } else if (data.name) {
      return data.name;
    }
    return "Unknown";
  };

  // ===== OUTCOMES – NOW WITH STABLE KEYS (THE FIX) =====
  useEffect(() => {
    const game = allGames.find(g => g.key === filters.game);
    const market = filters.market;

    if (!filters.game || !market || !game?.data?.outcomes) {
      setAvailableOutcomes([]);
      if (filters.outcome) onFilterChange("outcome", "");
      return;
    }

    let entries = Object.entries(game.data.outcomes).filter(
      ([, data]) => data.outcome_name === market
    );

    if (entries.length === 0) {
      entries = Object.entries(game.data.outcomes).filter(
        ([, data]) => data.outcome_name?.toLowerCase() === market.toLowerCase()
      );
    }

    // Apply player filter for props
    if (isPlayerPropMarket(market) && filters.player) {
      entries = entries.filter(([, data]) =>
        (data.outcome_target || data.player_name || data.name) === filters.player
      );
    }

    const outcomes = entries.map(([originalKey, data]) => {
      const display = formatOutcomeDisplay(data, market);
      // Stable, predictable key — this is what we store in filters.outcome
      const stableKey = `${market}|||${display}`;

      return {
        originalKey,     // real key in game.data.outcomes
        stableKey,       // stored in filters + used for UI
        display,
        data
      };
    }).sort((a, b) => a.display.localeCompare(b.display));

    setAvailableOutcomes(outcomes);

    // Validate current selection
    if (filters.outcome) {
      const stillValid = outcomes.some(o => o.stableKey === filters.outcome);
      if (!stillValid) {
        console.log("Clearing invalid outcome:", filters.outcome);
        onFilterChange("outcome", "");
      }
    }
  }, [filters.market, filters.player, filters.game, allGames, filters.outcome, onFilterChange]);

  // ===== VALIDATION =====
  const requiresPlayer = isPlayerPropMarket(filters.market);
  const canSelectOutcome = availableOutcomes.length > 0;

  const isOutcomeSelected = filters.outcome
    ? availableOutcomes.some(o => o.stableKey === filters.outcome)
    : false;

  const isSaveValid =
    Boolean(filters.game) &&
    Boolean(filters.market) &&
    isOutcomeSelected &&
    (!requiresPlayer || Boolean(filters.player));

  const selectedOutcomeText = isOutcomeSelected
    ? availableOutcomes.find(o => o.stableKey === filters.outcome)?.display
    : (availableOutcomes.length > 0 ? "Select Outcome" : "No outcomes available");

  // ===== SAVE BET =====
  const saveBet = useCallback(async () => {
    if (!isSaveValid) {
      console.error("Save validation failed", { filters, isSaveValid, isOutcomeSelected });
      return;
    }

    setSaving(true);
    try {
      const game = allGames.find(g => g.key === filters.game);
      if (!game) throw new Error("Game not found");

      const selectedOutcome = availableOutcomes.find(o => o.stableKey === filters.outcome);
      if (!selectedOutcome) throw new Error("Selected outcome not found");

      const outcomeData = game.data.outcomes[selectedOutcome.originalKey];
      if (!outcomeData) throw new Error("Outcome data missing");

      const playerName = requiresPlayer
        ? outcomeData.outcome_target || outcomeData.player_name || outcomeData.name || null
        : null;

      const betData = {
        id: Date.now(),
        sport: filters.sport,
        sportsbook: filters.sportsbook,
        market: filters.market,
        player: playerName,
        selectedOutcome: selectedOutcome.originalKey,
        gameId: game.key,
        gameName: game.displayName || `${game.data.away_team} @ ${game.data.home_team}`,
        homeTeam: game.data.home_team,
        awayTeam: game.data.away_team,
        universalId: game.data.info?.universal_id,
        outcomes: { [selectedOutcome.originalKey]: { ...outcomeData, change: 0 } },
        timestamp: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        action: "track"
      };

      const res = await fetch("http://localhost:5000/api/tracked-bets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(betData)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Server error ${res.status}`);
      }

      const result = await res.json();
      onBetSaved?.(betData);
      socket.emit("tracked_bet_added", { betId: result.betId, betData });

      setSnackbar({
        open: true,
        message: "Bet tracked successfully!",
        severity: "success"
      });
    } catch (err) {
      console.error("Save bet error:", err);
      setSnackbar({
        open: true,
        message: "Error: " + (err?.message || "Unknown"),
        severity: "error"
      });
    } finally {
      setSaving(false);
    }
  }, [filters, allGames, availableOutcomes, isSaveValid, requiresPlayer, onBetSaved]);

  return (
    <FiltersContainer>
      {/* Sportsbook */}
      <FilterGroup>
        <label>Sportsbook</label>
        <DropdownContainer ref={dropdownRefs.sportsbook}>
          <DropdownButton
            isOpen={dropdownOpen.sportsbook}
            onClick={() => toggleDropdown("sportsbook")}
          >
            {getDisplayValue("sportsbook")} <span>▼</span>
          </DropdownButton>
          <DropdownMenu isOpen={dropdownOpen.sportsbook}>
            <DropdownGrid>
              {sportsbooks.map(s => (
                <DropdownItem
                  key={s.value}
                  selected={filters.sportsbook === s.value}
                  onClick={() => handleFilterSelect("sportsbook", s.value)}
                >
                  {s.label}
                </DropdownItem>
              ))}
            </DropdownGrid>
          </DropdownMenu>
        </DropdownContainer>
      </FilterGroup>

      {/* Sport */}
      <FilterGroup>
        <label>Sport</label>
        <DropdownContainer ref={dropdownRefs.sport}>
          <DropdownButton
            disabled={!filters.sportsbook}
            isOpen={dropdownOpen.sport}
            onClick={() => filters.sportsbook && toggleDropdown("sport")}
          >
            {getDisplayValue("sport")} <span>▼</span>
          </DropdownButton>
          <DropdownMenu isOpen={dropdownOpen.sport}>
            <DropdownGrid>
              {sports.map(s => (
                <DropdownItem
                  key={s.value}
                  selected={filters.sport === s.value}
                  onClick={() => handleFilterSelect("sport", s.value)}
                >
                  {s.label}
                </DropdownItem>
              ))}
            </DropdownGrid>
          </DropdownMenu>
        </DropdownContainer>
      </FilterGroup>

      {/* Game */}
      <FilterGroup>
        <label>Game</label>
        <DropdownContainer ref={dropdownRefs.game}>
          <DropdownButton
            disabled={!filters.sport}
            isOpen={dropdownOpen.game}
            onClick={() => filters.sport && toggleDropdown("game")}
          >
            {getDisplayValue("game")} <span>▼</span>
          </DropdownButton>
          <DropdownMenu isOpen={dropdownOpen.game}>
            <DropdownGrid>
              {availableGames.map(g => (
                <DropdownItem
                  key={g.key}
                  selected={filters.game === g.key}
                  onClick={() => handleFilterSelect("game", g.key)}
                >
                  {g.name}
                </DropdownItem>
              ))}
            </DropdownGrid>
          </DropdownMenu>
        </DropdownContainer>
      </FilterGroup>

      {/* Market */}
      <FilterGroup>
        <label>Market</label>
        <DropdownContainer ref={dropdownRefs.market}>
          <DropdownButton
            disabled={!filters.game}
            isOpen={dropdownOpen.market}
            onClick={() => filters.game && toggleDropdown("market")}
          >
            {filters.market ? formatMarketName(filters.market) : "Select Market"} <span>▼</span>
          </DropdownButton>
          <DropdownMenu isOpen={dropdownOpen.market} style={{ maxHeight: "520px", overflowY: "auto" }}>
            <DropdownGrid>
              {availableMarkets.some(isGameLineMarket) && (
                <div style={{ marginBottom: "16px" }}>
                  <div style={groupHeaderStyle}>Game Lines</div>
                  {availableMarkets.filter(isGameLineMarket).sort().map(m => (
                    <DropdownItem
                      key={m}
                      selected={filters.market === m}
                      onClick={() => handleFilterSelect("market", m)}
                      style={{ paddingLeft: "28px" }}
                    >
                      {formatMarketName(m)}
                    </DropdownItem>
                  ))}
                </div>
              )}

              {availableMarkets.some(isPeriodMarket) && (
                <div style={{ marginBottom: "16px" }}>
                  <div style={groupHeaderStyle}>Halves & Quarters</div>
                  {availableMarkets.filter(isPeriodMarket).sort().map(m => (
                    <DropdownItem
                      key={m}
                      selected={filters.market === m}
                      onClick={() => handleFilterSelect("market", m)}
                      style={{ paddingLeft: "28px" }}
                    >
                      {formatMarketName(m)}
                    </DropdownItem>
                  ))}
                </div>
              )}

              {availableMarkets.some(isPlayerPropMarket) && (
                <div style={{ marginBottom: "16px" }}>
                  <div style={groupHeaderStyle}>Player Props</div>
                  {availableMarkets.filter(isPlayerPropMarket).sort().map(m => (
                    <DropdownItem
                      key={m}
                      selected={filters.market === m}
                      onClick={() => handleFilterSelect("market", m)}
                      style={{ paddingLeft: "28px" }}
                    >
                      {formatMarketName(m)}
                    </DropdownItem>
                  ))}
                </div>
              )}

              {availableMarkets.some(m => !isGameLineMarket(m) && !isPeriodMarket(m) && !isPlayerPropMarket(m)) && (
                <div style={{ marginBottom: "16px" }}>
                  <div style={groupHeaderStyle}>Other Markets</div>
                  {availableMarkets
                    .filter(m => !isGameLineMarket(m) && !isPeriodMarket(m) && !isPlayerPropMarket(m))
                    .sort()
                    .map(m => (
                      <DropdownItem
                        key={m}
                        selected={filters.market === m}
                        onClick={() => handleFilterSelect("market", m)}
                        style={{ paddingLeft: "28px", fontStyle: "italic", color: "#666" }}
                      >
                        {formatMarketName(m)}
                      </DropdownItem>
                    ))}
                </div>
              )}
            </DropdownGrid>
          </DropdownMenu>
        </DropdownContainer>
      </FilterGroup>

      {/* Player */}
      <FilterGroup>
        <label>Player</label>
        <DropdownContainer ref={dropdownRefs.player}>
          <DropdownButton
            disabled={!requiresPlayer || availablePlayers.length === 0}
            isOpen={dropdownOpen.player}
            onClick={() => requiresPlayer && availablePlayers.length > 0 && toggleDropdown("player")}
            style={{
              opacity: !requiresPlayer || availablePlayers.length === 0 ? 0.55 : 1,
              backgroundColor: !requiresPlayer || availablePlayers.length === 0 ? "#f8f9fa" : undefined
            }}
          >
            {filters.player || (requiresPlayer ? "Select Player" : "—")} <span>▼</span>
          </DropdownButton>
          <DropdownMenu isOpen={dropdownOpen.player}>
            <DropdownGrid>
              {availablePlayers.map(p => (
                <DropdownItem
                  key={p.name}
                  selected={filters.player === p.name}
                  onClick={() => handleFilterSelect("player", p.name)}
                >
                  {p.name}
                </DropdownItem>
              ))}
            </DropdownGrid>
          </DropdownMenu>
          {!requiresPlayer && filters.market && (
            <small style={{ color: "#888", fontSize: "11px" }}>
              Select a player prop market above
            </small>
          )}
        </DropdownContainer>
      </FilterGroup>

      {/* Outcome */}
      <FilterGroup>
        <label>Outcome</label>
        <DropdownContainer ref={dropdownRefs.outcome}>
          <DropdownButton
            disabled={!canSelectOutcome}
            isOpen={dropdownOpen.outcome}
            onClick={() => canSelectOutcome && toggleDropdown("outcome")}
            style={{
              color: isOutcomeSelected ? "#000" : "#888",
              fontWeight: isOutcomeSelected ? "600" : "400"
            }}
          >
            {selectedOutcomeText} <span>▼</span>
          </DropdownButton>
          {availableOutcomes.length > 0 && (
            <DropdownMenu isOpen={dropdownOpen.outcome}>
              <DropdownGrid>
                {availableOutcomes.map(o => (
                  <DropdownItem
                    key={o.stableKey}
                    selected={filters.outcome === o.stableKey}
                    onClick={() => handleFilterSelect("outcome", o.stableKey)}
                  >
                    {o.display}
                  </DropdownItem>
                ))}
              </DropdownGrid>
            </DropdownMenu>
          )}
        </DropdownContainer>
      </FilterGroup>

      {/* Save Button */}
      <FilterGroup>
        <SmallButton onClick={saveBet} disabled={!isSaveValid || saving}>
          {saving ? "Saving..." : "Save Bet"}
        </SmallButton>
        {!isSaveValid && filters.market && (
          <small style={{ color: "#dc3545", fontSize: "11px", marginTop: "4px", display: "block" }}>
            {!filters.outcome
              ? "Please select an outcome"
              : requiresPlayer && !filters.player
              ? "Please select a player"
              : "Invalid selection"}
          </small>
        )}
      </FilterGroup>

      <SnackbarAlert
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      />
    </FiltersContainer>
  );
}