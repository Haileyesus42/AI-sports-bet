import styled from "styled-components";

export const Container = styled.div`
  background: ${({ isDark }) => (isDark ? "#0f1117" : "#f8fafc")};
  color: ${({ isDark }) => (isDark ? "#e5e7eb" : "#1e293b")};
  padding: 20px;
  min-height: 90vh;
  width: 100%;
  overflow-y: auto;
  transition: all 0.3s ease;

  ::-webkit-scrollbar {
    width: 8px;
  }
  ::-webkit-scrollbar-thumb {
    background: ${({ isDark }) => (isDark ? "#374151" : "#cbd5e1")};
    border-radius: 6px;
  }
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 6px;

`;

export const Title = styled.h2`
  font-size: .9rem;
  font-weight: 600;
`;

export const Filters = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

export const Dropdown = styled.div`
  position: relative;
  select {
    padding: 6px 28px 6px 10px;
    border-radius: 8px;
    border: 1px solid ${({ isDark }) => (isDark ? "#374151" : "#cbd5e1")};
    background: ${({ isDark }) => (isDark ? "#1f2937" : "#ffffff")};
    color: ${({ isDark }) => (isDark ? "#e5e7eb" : "#1e293b")};
    appearance: none;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0.8rem;

    &:hover {
      border-color: ${({ isDark }) => (isDark ? "#4ade80" : "#3b82f6")};
    }
  }

  svg {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
  }
`;

export const ChartsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
`;

export const ChartCard = styled.div`
  flex: 1;
  min-width: 280px;
  background: ${({ isDark }) => (isDark ? "#1f2937" : "#ffffff")};
  border-radius: 12px;
  padding: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }
`;

export const ChartTitle = styled.h3`
  font-size: 1rem;
  font-weight: 500;
  margin-bottom: 12px;
`;

export const PieChartContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 6px;
`;

export const LegendContainer = styled.div`
  max-height: 160px;
  overflow-y: auto;
  padding: 6px 8px;
  flex: 1;

  ::-webkit-scrollbar {
    width: 6px;
  }
  ::-webkit-scrollbar-thumb {
    background: ${({ isDark }) => (isDark ? "#4b5563" : "#d1d5db")};
    border-radius: 4px;
  }
`;

export const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.75rem;
  margin-bottom: 6px;
  color: ${({ isDark }) => (isDark ? "#e5e7eb" : "#374151")};
`;

export const ColorDot = styled.span`
  width: 12px;
  height: 12px;
  border-radius: 50%;
`;

export const TableContainer = styled.div`
  max-height: 400px;
  overflow-y: auto;
  background: ${({ isDark }) => (isDark ? "#1f2937" : "#ffffff")};
  border-radius: 12px;
  padding: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
`;

export const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;

  th,
  td {
    padding: 10px;
    text-align: left;
  }

  th {
    border-bottom: 1px solid #94a3b8;
    font-weight: 500;
  }

  tr:nth-child(even) {
    background: ${({ isDark }) =>
      isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)"};
  }

  tr:hover {
    background: ${({ isDark }) =>
      isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"};
    transition: 0.2s ease;
  }
`;
