import styled from "styled-components";

export const PageContainer = styled.div`
  padding: 1.2rem 1rem;
  min-height: 100vh;
  width: 100%;
  background: ${(props) => props.theme.bgPrimary};
  color: ${(props) => props.theme.textPrimary};
  overflow-y: auto;
  transition: background 0.3s ease, color 0.3s ease;
`;

export const Header = styled.h1`
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
`;

export const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin-bottom: 1.2rem;
`;

export const StatCard = styled.div`
  background: ${(props) => props.theme.bgSecondary};
  color: ${(props) => props.theme.textPrimary};
  padding: 1rem;
  border-radius: 10px;
  box-shadow: ${(props) => props.theme.shadow};
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 12px rgba(0,0,0,0.1);
  }
`;

export const Label = styled.div`
  font-size: 0.7rem;
  color: ${(props) => (props.theme.isDark ? "#9ca3af" : "#6b7280")};
`;

export const Value = styled.div`
  font-size: 1.0rem;
  font-weight: 600;
`;

export const Change = styled.div`
  font-size: 0.8rem;
  color: ${({ positive }) => (positive ? "#16a34a" : "#dc2626")};
`;

export const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  align-items: start;

  @media (max-width: 1000px) {
    grid-template-columns: 1fr;
  }
`;

export const LeftContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const SectionRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const Section = styled.div`
  background: ${(props) => props.theme.bgSecondary};
  color: ${(props) => props.theme.textPrimary};
  border-radius: 10px;
  overflow: hidden;
  box-shadow: ${(props) => props.theme.shadow};
  display: flex;
  flex-direction: column;
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: ${({ bg }) => bg};
  color: #fff;
  padding: 0.6rem 1rem;
  font-weight: 400;
  font-size: 0.8rem;

  span {
    margin-left: auto;
    font-weight: 500;
  }
`;

export const SectionBody = styled.div`
  padding: 1rem;
  font-size: 0.8rem;
  flex: 1;
  display: flex;
  flex-direction: column;
`;

export const ListItem = styled.div`
  margin-bottom: 0.4rem;
  color: ${(props) => props.theme.textPrimary};
`;

export const ViewMoreButton = styled.button`
  margin-top: auto;
  padding: 0.4rem 0.8rem;
  background: ${(props) => props.theme.bgPrimary};
  color: ${(props) => props.theme.textPrimary};
  border: 1px solid ${(props) => props.theme.border};
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
  width: fit-content;
  transition: all 0.2s ease;

  &:hover {
    background: ${(props) => props.theme.accent};
    color: #fff;
  }
`;

export const Divider = styled.hr`
  border: none;
  border-top: 1px solid ${(props) => props.theme.border};
  margin: 0.7rem 0;
`;

export const RightPanel = styled.div`
  background: ${(props) => props.theme.bgSecondary};
  border-radius: 10px;
  padding: 1rem;
  box-shadow: ${(props) => props.theme.shadow};
  height: fit-content;
  position: sticky;
  top: 1rem;
`;

export const PanelHeader = styled.div`
  font-weight: 400;
  font-size: 0.8rem;
  color: ${(props) => props.theme.textPrimary};
  background: ${(props) => props.theme.bgPrimary};
  padding: 0.5rem 0.6rem;
  border-radius: 6px;
  margin-bottom: 0.4rem;
`;

export const PanelBody = styled.div`
  margin-bottom: 1rem;

`;

export const PanelStat = styled.div`
  font-size: 0.75rem;
  margin-bottom: 0.3rem;
  color: ${(props) => props.theme.textPrimary};
`;

