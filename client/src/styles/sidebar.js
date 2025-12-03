import styled from "styled-components"

export const MenuContainer = styled.div`
  display: flex;
  flex-direction: column;
  background: ${(props) => props.theme.bgPrimary || "linear-gradient(135deg, #0c0f1a, #101426, #161a2a)"};
  color: ${(props) => props.theme.textPrimary || "#e0e0e0"};
  height: 100vh;
  transition: all 0.3s ease;
  width: ${(props) => (props.menuOpen ? "240px" : "80px")};
  min-width: ${(props) => (props.menuOpen ? "240px" : "80px")};
  flex-shrink: 0;
  position: relative;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  z-index: 10;
`;

export const Flex = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 0;
`;

export const LogoIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${(props) => (props.menuOpen ? "48px" : "40px")};
  height: ${(props) => (props.menuOpen ? "48px" : "40px")};
  border-radius: 12px;
  background: ${(props) => props.theme.primary};
  color: white;
  font-weight: bold;
  font-size: 16px;
  transition: all 0.3s ease;
`;

export const Element = styled.div`
  display: flex;
  align-items: center;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 8px;
  margin: 2px 8px;

  &:hover {
    background: ${(props) => props.theme.hover};
  }

  svg {
    color: ${(props) => props.theme.text_primary};
    font-size: 24px;
  }
`;

export const NavText = styled.span`
  margin-left: 12px;
  font-size: 12px;
  color: ${(props) => props.theme.text_primary};
  white-space: nowrap;
  overflow: hidden;
  opacity: ${(props) => (props.menuOpen ? 1 : 0)};
  transition: all 0.3s ease;
`;

export const HR = styled.hr`
  border: 1px;
  height: 1px;
  background: ${(props) => props.theme.border};
  margin: 8px 0;
`;

export const ToggleButton = styled.button`
  position: absolute;
  bottom: 20px;
  right: ${(props) => (props.menuOpen ? "10px" : "-5px")};
  background: ${(props) => props.theme.primary};
  color: white;
  border: none;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: bold;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
`;
