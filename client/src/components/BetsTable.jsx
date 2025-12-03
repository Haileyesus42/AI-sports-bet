import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useTheme } from 'styled-components';
import { Trash2, ExternalLink, ArrowUp, ArrowDown, Minus, RefreshCw } from 'lucide-react';
import socket from '../utils/socket';
import { useTelegram } from '../hooks/useTelegram';
import {
  TableWrapper,
  Table,
  THead,
  Th,
  Td,
  Tr
} from "../styles/dashboard";

// Helper to create a stable checksum for a bet
const createBetChecksum = (bet) => {
  if (!bet) return '';
  return `${bet.id}_${bet.updatedAt || bet.createdAt}_${JSON.stringify(bet.outcomes || {}).length}`;
};

// Compare two arrays of bets efficiently
const arraysAreEqual = (prev, next) => {
  if (prev.length !== next.length) return false;
  
  for (let i = 0; i < prev.length; i++) {
    if (createBetChecksum(prev[i]) !== createBetChecksum(next[i])) {
      return false;
    }
  }
  return true;
};

const BetsTable = React.memo(({ favoritesExpanded = true, connectionStatus, refreshTrigger }) => {
  const theme = useTheme();
  const [trackedBets, setTrackedBets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); // NEW: Separate state for refresh
  const [error, setError] = useState(null);
  const [deletingBets, setDeletingBets] = useState(new Set());

  // Prevent flicker + track previous state
  const previousBetsRef = useRef(new Map());
  const isInitialLoadRef = useRef(true);
  const lastFetchTimeRef = useRef(0);

  const { sendNewBetToSubscribers, sendLineUpdateToSubscribers } = useTelegram();

  // LOAD BETS with optimized updates
  const loadTrackedBets = useCallback(async (force = false, showRefreshSpinner = false) => {
    // Debounce rapid calls
    const now = Date.now();
    if (!force && now - lastFetchTimeRef.current < 2000) {
      console.log('Skipping rapid fetch');
      return;
    }
    lastFetchTimeRef.current = now;

    try {
      setError(null);
      
      // Set appropriate loading state
      if (showRefreshSpinner) {
        setRefreshing(true); // Show refresh spinner instead of full loading
      } else if (trackedBets.length === 0) {
        setLoading(true); // Only show full loading on first load
      }

      const res = await fetch('http://localhost:5000/api/tracked-bets');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const betsArray = Array.isArray(data) ? data : data.data || data.bets || [];

      // Sort consistently to prevent array order changes
      const sortedBets = [...betsArray].sort((a, b) => {
        const timeA = a.updatedAt || a.createdAt || a.id;
        const timeB = b.updatedAt || b.createdAt || b.id;
        return new Date(timeB) - new Date(timeA);
      });

      setTrackedBets(prev => {
        // Skip update if arrays are identical
        if (arraysAreEqual(prev, sortedBets)) {
          setLoading(false);
          setRefreshing(false);
          return prev;
        }

        // Update previous state for comparison
        if (!isInitialLoadRef.current) {
          previousBetsRef.current = new Map(prev.map(b => [b.id, b]));
        }

        isInitialLoadRef.current = false;
        setLoading(false);
        setRefreshing(false);
        return sortedBets;
      });

    } catch (err) {
      console.error('Load error:', err);
      setError(prev => prev === err.message ? prev : err.message);
      setLoading(false);
      setRefreshing(false);
    }
  }, [trackedBets.length]);

  // Handle refresh button click
  const handleRefresh = useCallback(() => {
    loadTrackedBets(true, true); // Force refresh with spinner
  }, [loadTrackedBets]);

  // ONLY SEND TELEGRAM IF ≥1% CHANGE (absolute value)
  const checkForSignificantLineUpdates = useCallback(() => {
    if (isInitialLoadRef.current || trackedBets.length === 0) return;

    trackedBets.forEach(currentBet => {
      const previousBet = previousBetsRef.current.get(currentBet.id);
      if (!previousBet?.outcomes) return;

      let hasSignificantChange = false;

      for (const [key, outcome] of Object.entries(currentBet.outcomes || {})) {
        const prev = previousBet.outcomes?.[key];
        if (!prev?.odds || !outcome?.odds) continue;

        const change = outcome.change;
        if (change !== null && change !== undefined && Math.abs(Number(change)) >= 10.0) {
          hasSignificantChange = true;
          break;
        }
      }

      if (hasSignificantChange) {
        console.log(`1%+ CHANGE → Telegram Alert: ${currentBet.gameName}`);
        sendLineUpdateToSubscribers(currentBet, previousBet).catch(console.error);
      }
    });

    // Update previous state
    previousBetsRef.current = new Map(trackedBets.map(b => [b.id, b]));
  }, [trackedBets, sendLineUpdateToSubscribers]);

  // Socket listeners + initial load
  useEffect(() => {
    loadTrackedBets();

    // Debounced socket handlers
    const createDebouncedHandler = (callback, delay = 1000) => {
      let timeout;
      return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => callback(...args), delay);
      };
    };

    const handlers = {
      tracked_bets_updated: createDebouncedHandler(() => {
        console.log('Socket: tracked_bets_updated');
        loadTrackedBets();
      }, 500),
      
      tracked_bet_added: createDebouncedHandler(async (data) => {
        console.log('Socket: tracked_bet_added');
        if (data.betData) {
          await sendNewBetToSubscribers(data.betData);
        }
        loadTrackedBets();
      }, 500),
      
      tracked_bet_deleted: createDebouncedHandler(() => {
        console.log('Socket: tracked_bet_deleted');
        loadTrackedBets();
      }, 500),
      
      line_update: createDebouncedHandler(() => {
        console.log('Socket: line_update');
        loadTrackedBets();
      }, 500)
    };

    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));

    return () => {
      Object.keys(handlers).forEach(event => socket.off(event));
    };
  }, [loadTrackedBets, sendNewBetToSubscribers]);

  // Trigger 1%+ alert check when bets update
  useEffect(() => {
    if (!isInitialLoadRef.current) {
      const timeout = setTimeout(() => {
        checkForSignificantLineUpdates();
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [trackedBets, checkForSignificantLineUpdates]);

  // Delete bet
  const deleteBet = useCallback(async (betId) => {
    setDeletingBets(s => new Set(s).add(betId));
    try {
      const res = await fetch(`http://localhost:5000/api/tracked-bets/${betId}`, { method: 'DELETE' });
      if (res.ok) {
        // Optimistic update
        setTrackedBets(prev => prev.filter(b => b.id !== betId));
      }
    } catch (err) {
      alert('Delete failed');
      loadTrackedBets(true);
    } finally {
      setDeletingBets(s => { const ns = new Set(s); ns.delete(betId); return ns; });
    }
  }, [loadTrackedBets]);

  // Memoize helper functions
  const getOutcomeData = useCallback((bet) => {
    if (!bet.outcomes || Object.keys(bet.outcomes).length === 0) {
      return { side: '-', line: '-', price: '-', link: '#', change: null };
    }
    const outcome = Object.values(bet.outcomes)[0];
    return {
      side: outcome.outcome_target || outcome.name || 'Unknown',
      line: outcome.outcome_line,
      price: outcome.odds,
      link: outcome.link,
      change: outcome.change
    };
  }, []);

  const formatChange = useCallback((change) => {
    if (change === null || change === undefined || isNaN(change)) {
      return { display: '-', icon: <Minus size={12} />, color: theme.textSecondary };
    }
    const val = typeof change === 'string' ? parseFloat(change) : change;
    const abs = Math.abs(val).toFixed(1);
    const display = val > 0 ? `+${abs}%` : `-${abs}%`;
    return {
      display,
      icon: val > 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />,
      color: val > 0 ? '#34d399' : '#ef4444',
      tooltip: val > 0 ? `Improved ${abs}%` : `Worsened ${abs}%`
    };
  }, [theme.textSecondary]);

  const getGameTime = useCallback((gameId) => {
    if (!gameId) return '-';
    const parts = gameId.split(', ');
    if (parts.length < 3) return '-';
    const date = new Date(parts[1]);
    const hour = parseInt(parts[2]);
    const displayHour = hour % 12 || 12;
    const period = hour >= 12 ? 'PM' : 'AM';
    return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${displayHour}${period}`;
  }, []);

  const Spinner = useCallback(({ size = 14 }) => (
    <div style={{ width: size, height: size, border: '2px solid transparent', borderTop: '2px solid #ef4444', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
  ), []);

  // Memoize table rows
  const tableRows = useMemo(() => {
    return trackedBets.map(bet => {
      const o = getOutcomeData(bet);
      const change = formatChange(o.change);
      const isDeleting = deletingBets.has(bet.id);

      return {
        id: bet.id,
        bet,
        o,
        change,
        isDeleting
      };
    });
  }, [trackedBets, getOutcomeData, formatChange, deletingBets]);

  // Render table content - memoized
  const renderTable = useCallback(() => (
    <>
      <div style={{ padding: '10px 12px', fontSize: '13px', color: theme.textSecondary, borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>
          {trackedBets.length} tracked bet{trackedBets.length !== 1 ? 's' : ''}
          <span style={{ marginLeft: '10px', fontSize: '11px', background: 'rgba(52, 211, 153, 0.1)', color: theme.primary, padding: '3px 8px', borderRadius: '4px' }}>
            Live
          </span>
        </span>
        <button 
          onClick={handleRefresh} 
          disabled={refreshing}
          style={{ 
            background: 'transparent', 
            border: `1px solid ${theme.primary}`, 
            color: theme.primary, 
            padding: '4px 12px', 
            borderRadius: '4px', 
            fontSize: '12px', 
            cursor: 'pointer', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px',
            opacity: refreshing ? 0.6 : 1
          }}
        >
          <RefreshCw size={12} className={refreshing ? 'spinning' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {refreshing ? (
        // Show a subtle refresh indicator WITHOUT replacing the entire table
        <div style={{ 
          position: 'absolute', 
          top: '45px', 
          left: 0, 
          right: 0, 
          background: 'rgba(255, 255, 255, 0.8)', 
          backdropFilter: 'blur(2px)',
          zIndex: 10,
          padding: '8px',
          textAlign: 'center',
          fontSize: '12px',
          color: theme.textSecondary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px'
        }}>
          <div style={{ width: '16px', height: '16px', border: '2px solid #f3f3f3', borderTop: '2px solid #3498db', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          Refreshing data...
        </div>
      ) : null}

      <Table style={{ opacity: refreshing ? 0.7 : 1 }}>
        <THead>
          <tr>
            <Th style={{ width: '90px' }}>Sport/Book</Th>
            <Th style={{ width: '200px' }}>Game</Th>
            <Th style={{ width: '90px' }}>Market</Th>
            <Th style={{ width: '70px' }}>Line</Th>
            <Th style={{ width: '80px' }}>Odds</Th>
            <Th style={{ width: '80px' }}>Change</Th>
            <Th style={{ width: '60px' }}>Link</Th>
            <Th style={{ width: '90px' }}>Time</Th>
            <Th style={{ width: '50px' }}></Th>
          </tr>
        </THead>
        <tbody>
          {tableRows.map(({ id, bet, o, change, isDeleting }) => (
            <Tr key={id}>
              <Td style={{ padding: '8px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', background: theme.primary, color: 'white', padding: '3px 6px', borderRadius: '4px', textAlign: 'center' }}>
                    {bet.sport?.toUpperCase() || "-"}
                  </div>
                  <div style={{ fontSize: '10px', color: theme.textSecondary, textAlign: 'center' }}>
                    {bet.sportsbook?.charAt(0).toUpperCase() + bet.sportsbook?.slice(1) || "-"}
                  </div>
                </div>
              </Td>
              <Td style={{ padding: '8px', minWidth: '200px' }}>
                <div style={{ fontWeight: '600', fontSize: '13px' }}>{bet.gameName || 'Unknown'}</div>
                {o.side !== 'Unknown' && <div style={{ fontSize: '11px', color: theme.textSecondary, marginTop: '3px' }}>{o.side}</div>}
              </Td>
              <Td style={{ padding: '8px', fontSize: '12px' }}>{bet.market || "-"}</Td>
              <Td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: '600' }}>
                {o.line && o.line !== '-' ? (o.line > 0 ? `+${o.line}` : o.line) : "-"}
              </Td>
              <Td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: '700' }}>
                <span style={{ color: o.price?.startsWith('+') ? '#34d399' : '#ef4444' }}>{o.price || "-"}</span>
              </Td>
              <Td style={{ padding: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }} title={change.tooltip}>
                  {change.icon}
                  <span style={{ fontSize: '11px', fontWeight: '600', color: change.color, fontFamily: 'monospace' }}>
                    {change.display}
                  </span>
                </div>
              </Td>
              <Td style={{ padding: '8px' }}>
                {o.link?.includes('http') ? (
                  <a href={o.link} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', padding: '5px', border: `1px solid ${theme.primary}`, borderRadius: '4px' }}>
                    <ExternalLink size={14} color={theme.primary} />
                  </a>
                ) : "-"}
              </Td>
              <Td style={{ padding: '8px', fontSize: '11px', color: theme.textSecondary }}>
                {getGameTime(bet.gameId)}
              </Td>
              <Td style={{ padding: '8px' }}>
                <button 
                  onClick={() => !isDeleting && deleteBet(bet.id)} 
                  disabled={isDeleting || refreshing}
                  style={{ padding: '5px', border: `1px solid ${isDeleting ? '#94a3b8' : '#ef4444'}`, borderRadius: '4px' }}
                >
                  {isDeleting ? <Spinner /> : <Trash2 size={14} color="#ef4444" />}
                </button>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </>
  ), [
    trackedBets.length, 
    theme, 
    refreshing, 
    handleRefresh, 
    tableRows, 
    getGameTime, 
    deleteBet, 
    Spinner
  ]);

  // RENDER LOGIC — Only show full loading on initial load
  if (loading && trackedBets.length === 0) {
    return (
      <TableWrapper favoritesExpanded={favoritesExpanded}>
        <div style={{ padding: '40px', textAlign: 'center', color: theme.textSecondary }}>
          Loading your tracked bets...
        </div>
      </TableWrapper>
    );
  }

  if (error && trackedBets.length === 0) {
    return (
      <TableWrapper favoritesExpanded={favoritesExpanded}>
        <div style={{
          padding: '40px',
          textAlign: 'center',
          color: theme.textSecondary,
          fontSize: '14px'
        }}>
          Could not load tracked bets. Please try again later.
        </div>
      </TableWrapper>
    );
  }

  return (
    <TableWrapper favoritesExpanded={favoritesExpanded} style={{ position: 'relative' }}>
      {renderTable()}
      <style jsx>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinning { animation: spin 1s linear infinite; }
      `}</style>
    </TableWrapper>
  );
});

BetsTable.displayName = 'BetsTable';

export default BetsTable;