import styled from "styled-components";
import RefreshIconBase from "@mui/icons-material/Refresh";
import SettingsIconBase from "@mui/icons-material/Settings";

// ------------------- App Bar -------------------
export const AppBarContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 18px;
  background: ${(props) => props.theme.bgPrimary};
  color: ${(props) => props.theme.textPrimary};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15), 0 1px 8px rgba(0, 0, 0, 0.1);
  height: 45px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  position: relative;
  z-index: 1000;
`;

export const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 700;
  font-size: 20px;
  color: ${(props) => props.theme.primary};
  letter-spacing: -0.5px;
`;

export const LogoIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, ${(props) => props.theme.primary}, #14b8a6);
  color: white;
  box-shadow: 0 2px 8px rgba(52, 211, 153, 0.3);
`;

export const CenterSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 24px;
  position: absolute;
  left: 60%;
  transform: translateX(-50%);
  width: auto;
  max-width: 600px;
`;

// ------------------- Dropdown -------------------
export const DropdownContainer = styled.div`
  position: relative;
  display: inline-block;
  background: ${(props) => props.theme.bgPrimary};
  color: ${(props) => props.theme.textPrimary};
`;

export const DropdownButton = styled.div`
  padding: 6px 12px;
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => props.theme.textPrimary};
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 2px solid transparent;
  display: flex;
  align-items: center;
  gap: 4px;

  &:hover {
    color: ${(props) => props.theme.primary};
    border-bottom-color: ${(props) => props.theme.primary};
    svg {
      transform: rotate(180deg);
    }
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
    ${(props) => (props.isOpen ? "translateY(0)" : "translateY(-10px)")};
  margin-top: 10px;
  min-width: 160px;
  background: ${(props) => props.theme.cardBg};
  color: ${(props) => props.theme.textDropdown};
  border-radius: 10px;
  padding: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(12px);
  opacity: ${(props) => (props.isOpen ? 1 : 0)};
  visibility: ${(props) => (props.isOpen ? "visible" : "hidden")};
  transition: all 0.25s ease-in-out;
  z-index: 1100;

  &::before {
    content: '';
    position: absolute;
    top: -6px;
    left: 50%;
    transform: translateX(-50%) rotate(45deg);
    width: 12px;
    height: 12px;
    background: ${(props) => props.theme.cardBg};
  }
`;

export const DropdownGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  max-height: 140px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 500px;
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
  padding: 8px 12px;
  background: ${(props) => props.theme.bgSecondary };
  border: none;
  border-radius: 6px;
  font-size: 13px;
  color: ${(props) => props.theme.primary};
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  white-space: nowrap; /* keep single line */
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    background: ${(props) => props.theme.primary + "15"};
    color: ${(props) => props.theme.primary};
    transform: translateY(-1px);
  }
`;


// ------------------- User Icons -------------------
export const RefreshIcon = styled(RefreshIconBase)`
  font-size: 20px;
  cursor: pointer;
  color: ${(props) => props.theme.textSecondary};
  padding: 6px;
  border-radius: 6px;
  background: ${(props) => props.theme.bgIcon};

  &:hover {
    color: ${(props) => props.theme.primary};
    background: ${(props) => props.theme.bgIconHover};
    transform: rotate(90deg);
  }

  &:active {
    transform: rotate(180deg);
  }
`;


export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
`;

export const ModalContent = styled.div`
  background: ${(props) => props.theme.bgLight};
  padding: 24px;
  border-radius: 12px;
  min-width: 320px;
  max-width: 400px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
`;

export const ModalHeader = styled.h3`
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 600;
  color: ${(props) => props.theme.textPrimary};
`;

export const ModalCloseButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: ${(props) => props.theme.textSecondary};

  &:hover {
    color: ${(props) => props.theme.primary};
  }
`;
