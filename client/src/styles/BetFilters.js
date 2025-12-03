import styled, { keyframes } from "styled-components";

// ===== Keyframes =====
const pulse = keyframes`
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
`;

// ===== Filter Layout Components =====
const FiltersContainer = styled.section`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: end;
  padding: 1rem;
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 5;
  background: ${(props) => props.theme.bgSecondary || "rgba(17, 21, 28, 0.9)"};
  border-bottom: 1px solid ${(props) => props.theme.border || "rgba(255, 255, 255, 0.1)"};
  border-radius: 8px;
  margin-bottom: 1rem;
`;

// ===== Dropdown Components =====
const DropdownContainer = styled.div`
  position: relative;
  display: inline-block;
  min-width: 160px;
`;

const DropdownButton = styled.div`
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 500;
  color: ${(props) => props.theme.textPrimary || "#e0e0e0"};
  background: ${(props) => props.theme.inputBg || "rgba(26, 31, 41, 0.8)"};
  border: 1px solid ${(props) => props.theme.inputBorder || "rgba(120, 120, 120, 0.3)"};
  border-radius: 6px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 160px;
  white-space: nowrap;
  opacity: ${props => props.disabled ? 0.6 : 1};

  &:hover {
    border-color: ${(props) => !props.disabled && (props.theme.primary || "#34d399")};
    box-shadow: ${(props) => !props.disabled && `0 1px 4px ${props.theme.primary ? props.theme.primary + "30" : "rgba(52, 211, 153, 0.2)"}`};
  }

  span {
    font-size: 10px;
    transition: transform 0.2s ease;
    transform: ${props => props.isOpen ? 'rotate(180deg)' : 'rotate(0deg)'};
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 6px;
  background: ${(props) => props.theme.cardBg || "rgba(26, 31, 41, 0.95)"};
  color: ${(props) => props.theme.textDropdown || "#e0e0e0"};
  border-radius: 6px;
  padding: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(14px);
  border: 1px solid ${(props) => props.theme.border || "rgba(255, 255, 255, 0.1)"};
  opacity: ${(props) => (props.isOpen ? 1 : 0)};
  visibility: ${(props) => (props.isOpen ? "visible" : "hidden")};
  pointer-events: ${(props) => (props.isOpen ? "auto" : "none")};
  transition: all 0.2s ease-in-out;
  z-index: 1100;
  max-height: 300px;
  overflow: hidden;
  min-width: 250px;
`;

const DropdownGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-height: 350px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 250px;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: ${(props) => props.theme.scrollbarTrack || "rgba(255, 255, 255, 0.05)"};
    border-radius: 2px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${(props) => props.theme.primary || "#34d399"};
    border-radius: 2px;
    transition: all 0.2s ease;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: ${(props) => props.theme.primary ? props.theme.primary + "DD" : "#34d399DD"};
  }
`;

const DropdownItem = styled.button`
  padding: 6px 8px;
  background: ${(props) => props.selected ? (props.theme.primary + "20") : (props.theme.bgSecondary || "rgba(17, 21, 28, 0.8)")};
  border: none;
  border-radius: 4px;
  font-size: 12px;
  color: ${(props) => props.selected ? (props.theme.primary || "#34d399") : (props.theme.textPrimary || "#e0e0e0")};
  text-align: left;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: normal;
  word-wrap: break-word;
  border: 1px solid ${(props) => props.selected ? (props.theme.primary + "40") : 'transparent'};
  width: 100%;
  line-height: 1.3;

  &:hover {
    background: ${(props) => props.theme.primary ? props.theme.primary + "15" : "rgba(52, 211, 153, 0.1)"};
    color: ${(props) => props.theme.primary || "#34d399"};
    transform: translateY(-1px);
  }
`;

// ===== Input and Button Components =====
const FilterButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.8rem;
  border-radius: 6px;
  background: ${(props) => props.theme.primary ? `linear-gradient(90deg, ${props.theme.primary}, ${props.theme.primary}dd)` : "linear-gradient(90deg, #34d399, #14b8a6)"};
  color: white;
  font-weight: 600;
  border: none;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s;
  font-size: 12px;
  min-width: 90px;
  justify-content: center;
  opacity: ${props => props.disabled ? 0.6 : 1};
  
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px ${(props) => props.theme.primary ? props.theme.primary + "40" : "rgba(52, 211, 153, 0.4)"};
  }
  
  &:active:not(:disabled) {
    transform: translateY(0);
  }
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 160px;
  
  label {
    font-size: 11px;
    font-weight: 600;
    color: ${(props) => props.theme.textSecondary || "#94a3b8"};
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
`;

// Export all components
export {
  FiltersContainer,
  DropdownContainer,
  DropdownButton,
  DropdownMenu,
  DropdownGrid,
  DropdownItem,
  FilterButton,
  FilterGroup,
  pulse
};