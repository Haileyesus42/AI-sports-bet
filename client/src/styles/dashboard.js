import styled, { keyframes } from "styled-components";

// ===== Keyframes =====
export const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

export const pulse = keyframes`
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
`;

// Flash animation for updated rows
const flashAnimation = keyframes`
  0% { background-color: rgba(59, 130, 246, 0.1); }
  50% { background-color: rgba(59, 130, 246, 0.3); }
  100% { background-color: transparent; }
`;

// ===== General Layout Components =====
export const Container = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background: ${(props) => props.theme.bgPrimary || "linear-gradient(135deg, #0c0f1a, #101426, #161a2a)"};
  color: ${(props) => props.theme.textPrimary || "#e0e0e0"};
  font-family: 'Inter', sans-serif;
  overflow-x: hidden;
  transition: all 0.3s ease;
`;

export const Content = styled.div`
  flex: 1;
  overflow-y: auto;
  padding-bottom: 1rem;
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: ${(props) => props.theme.scrollbarTrack || "rgba(255, 255, 255, 0.05)"};
  }
  &::-webkit-scrollbar-thumb {
    background: ${(props) => props.theme.scrollbarThumb || "#34d399"};
    border-radius: 3px;
  }
`;

export const Filters = styled.section`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: center;
  padding: 1rem 2rem;
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 5;
  background: ${(props) => props.theme.bgSecondary || "rgba(17, 21, 28, 0.8)"};
  border-bottom: 1px solid ${(props) => props.theme.border || "rgba(255, 255, 255, 0.1)"};
`;

export const Footer = styled.footer`
  text-align: center;
  font-size: 0.8rem;
  color: ${(props) => props.theme.textSecondary || "#9ca3af"};
  padding: 1.2rem;
  border-top: 1px solid ${(props) => props.theme.border || "rgba(255, 255, 255, 0.08)"};
  background: ${(props) => props.theme.bgSecondary || "rgba(17, 21, 28, 0.95)"};
  position: sticky;
  bottom: 0;
  width: 100%;
  backdrop-filter: blur(10px);
`;

// ===== Dropdown Components =====
export const DropdownContainer = styled.div`
  position: relative;
  display: inline-block;
  background: ${(props) => props.theme.bgPrimary};
  color: ${(props) => props.theme.textPrimary};
`;

// In your dashboard.js styles file

export const DropdownButton = styled.div`
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => props.theme.textPrimary};
  background: ${(props) => props.theme.inputBg || "rgba(26, 31, 41, 0.8)"};
  border: 1px solid ${(props) => props.theme.inputBorder || "rgba(120, 120, 120, 0.3)"};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 180px; /* base width */
  white-space: nowrap;

  &:hover {
    color: ${(props) => props.theme.primary};
    border-color: ${(props) => props.theme.primary};
    box-shadow: 0 2px 8px ${(props) => props.theme.primary + "30"};
  }

  svg {
    font-size: 16px;
    transition: transform 0.3s ease;
  }
`;

export const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%)
    ${(props) => (props.isOpen ? "translateY(8px)" : "translateY(-10px)")};
  margin-top: 10px;
  min-width: 220px;
  max-width: 600px;
  background: ${(props) => props.theme.cardBg || "rgba(26, 31, 41, 0.95)"};
  color: ${(props) => props.theme.textDropdown || "#e0e0e0"};
  border-radius: 12px;
  padding: 14px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(14px);
  opacity: ${(props) => (props.isOpen ? 1 : 0)};
  visibility: ${(props) => (props.isOpen ? "visible" : "hidden")};
  pointer-events: ${(props) => (props.isOpen ? "auto" : "none")};
  transition: all 0.25s ease-in-out;
  z-index: 1100;

  &::before {
    content: '';
    position: absolute;
    top: -7px;
    left: 50%;
    transform: translateX(-50%) rotate(45deg);
    width: 14px;
    height: 14px;
    background: ${(props) => props.theme.cardBg || "rgba(26, 31, 41, 0.95)"};
    z-index: -1;
  }
`;

export const DropdownGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-height: 140px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 300px;
  background: ${(props) => props.theme.cardBg};

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: ${(props) => props.theme.scrollTrack};
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${(props) => props.theme.primary};
    border-radius: 3px;
    transition: all 0.2s ease;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: ${(props) => props.theme.primary + "DD"};
  }
`;

export const DropdownItem = styled.button`
  padding: 2px 6px;
  background: ${(props) => props.theme.bgSecondary };
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: ${(props) => props.theme.primary};
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 80%;
  white-space: nowrap; /* keep single line */
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    background: ${(props) => props.theme.primary + "15"};
    color: ${(props) => props.theme.primary};
    transform: translateY(-1px);
  }
`;

// ===== Input and Button Components =====
export const Input = styled.input`
  background: ${(props) => props.theme.inputBg || "rgba(26, 31, 41, 0.8)"};
  color: ${(props) => props.theme.textPrimary || "#e0e0e0"};
  padding: 0.4rem 0.6rem;
  border-radius: 0.5rem;
  border: 1px solid ${(props) => props.theme.inputBorder || "rgba(120, 120, 120, 0.3)"};
  outline: none;
  width: 15rem;
  font-size: 0.8rem;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: ${(props) => props.theme.primary || "#34d399"};
    box-shadow: 0 2px 8px ${(props) => props.theme.primary ? props.theme.primary + "20" : "rgba(52, 211, 153, 0.2)"};
    transform: translateY(-1px);
  }
  
  &:focus {
    border-color: ${(props) => props.theme.primary || "#34d399"};
    box-shadow: 0 0 0 1px ${(props) => props.theme.primary + "20" || "rgba(52, 211, 153, 0.2)"};
  }
  
  &::placeholder {
    color: ${(props) => props.theme.textSecondary || "#94a3b8"};
  }
`;

export const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.6rem 1rem;
  border-radius: 0.7rem;
  background: ${(props) => props.theme.primary ? `linear-gradient(90deg, ${props.theme.primary}, ${props.theme.primary}dd)` : "linear-gradient(90deg, #34d399, #14b8a6)"};
  color: white;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 0.8rem;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px ${(props) => props.theme.primary ? props.theme.primary + "40" : "rgba(52, 211, 153, 0.4)"};
  }
  
  &:active {
    transform: translateY(0);
  }
`;

export const IconButton = styled.button`
  background: ${(props) => props.color || "#ef4444"};
  border: none;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  
  svg {
    width: 1rem;
    height: 1rem;
    color: white;
  }
  
  &:hover {
    opacity: 0.8;
    transform: translateY(-1px);
    box-shadow: 0 1px 4px ${(props) => props.color ? props.color + "30" : "rgba(239, 68, 68, 0.3)"};
  }
`;

// ===== Status and Indicator Components =====
export const ConnectionStatus = styled.div`
  position: absolute;
  top: 1rem;
  left: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: ${props => props.theme.textSecondary};
  
  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: ${props => props.connected ? '#10b981' : '#ef4444'};
    animation: ${props => props.connected ? 'pulse 2s infinite' : 'none'};
  }
  
  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
`;

export const MovementIndicator = styled.span`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 600;
  color: ${props => {
    switch (props.movement) {
      case 'up': return '#10b981';
      case 'down': return '#ef4444';
      default: return props.theme.textSecondary;
    }
  }};
`;

export const StatusDot = styled.span`
  display: inline-block;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background-color: ${(props) => (props.active ? "#34d399" : "#ef4444")};
  margin-right: 0.5rem;
  box-shadow: 0 0 4px ${(props) => (props.active ? "rgba(52, 211, 153, 0.4)" : "rgba(239, 68, 68, 0.4)")};
`;

export const LoadingSpinner = styled.div`
  animation: ${spin} 1s linear infinite;
  display: inline-flex;
`;

// ===== Row Style Components (for Tables) =====
export const UpdatedRow = styled.tr`
  animation: ${flashAnimation} 3s ease-in-out;
  
  td {
    border-left: 3px solid #3b82f6;
  }
`;

export const SuspendedRow = styled.tr`
  opacity: 0.6;
  background-color: ${props => props.theme.backgroundSecondary}20;
  
  td {
    color: ${props => props.theme.textSecondary};
    font-style: italic;
  }
`;

// ===== Table Components =====
export const TableWrapper = styled.div`
  margin: ${(props) => (props.favoritesExpanded ? "1.5rem auto" : "0.5rem auto")};
  width: 95%;
  border-radius: 0.8rem;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  max-height: ${(props) => (props.favoritesExpanded ? "400px" : "600px")};
  overflow-y: auto;
  overflow-x: auto;
  background: ${(props) => props.theme.bgSecondary || "rgba(17, 21, 28, 0.6)"};
  border: 1px solid ${(props) => props.theme.border || "rgba(255, 255, 255, 0.1)"};
  transition: all 0.4s ease-in-out;

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  &::-webkit-scrollbar-track {
    background: ${(props) => props.theme.scrollbarTrack || "rgba(255, 255, 255, 0.05)"};
  }
  &::-webkit-scrollbar-thumb {
    background: ${(props) => props.theme.scrollbarThumb || "#34d399"};
    border-radius: 3px;
  }
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.75rem;
`;

export const THead = styled.thead`
  position: sticky;
  top: 0;
  background: ${(props) => props.theme.tableHeader || "linear-gradient(90deg, #1a1f29, #161b23)"};
  color: ${(props) => props.theme.textSecondary || "#94a3b8"};
  text-transform: uppercase;
  font-weight: 500;
  font-size: 0.7rem;
  letter-spacing: 0.5px;
`;

export const Th = styled.th`
  padding: 0.8rem 0.8rem;
  text-align: left;
  border-bottom: 1px solid ${(props) => props.theme.border || "rgba(255, 255, 255, 0.1)"};
  white-space: nowrap;
`;

export const Td = styled.td`
  padding: 0.7rem 0.8rem;
  border-bottom: 1px solid ${(props) => props.theme.borderLight || "rgba(255, 255, 255, 0.05)"};
  white-space: nowrap;
`;

export const Tr = styled.tr`
  transition: background 0.3s;
  
  &:hover {
    background: ${(props) => props.theme.hover || "rgba(27, 33, 44, 0.8)"};
  }
  
  &:last-child td {
    border-bottom: none;
  }
`;