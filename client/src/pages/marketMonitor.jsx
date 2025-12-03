import React, { useState, useMemo } from "react";
import {Container, Header, Title, Filters, Dropdown, ChartsRow, ChartCard, ChartTitle, PieChartContainer,
        LegendContainer, LegendItem, ColorDot, TableContainer, StyledTable} from "../styles/marketMonitor"


import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { ChevronDown } from "lucide-react";
import data from "../data/draftkings.json";

const MarketMonitor = ({ darkMode }) => {
  const isDark = darkMode;

  const bookies = Object.keys(data);
  const [selectedBook, setSelectedBook] = useState(bookies[0]);
  const sports = Object.keys(data[selectedBook]);
  const [selectedSport, setSelectedSport] = useState(sports[0]);
  const markets = data[selectedBook][selectedSport];

  // ---- Chart Data ----
  const barData = useMemo(
    () =>
      Object.keys(data[selectedBook]).map((sport) => ({
        sport,
        markets: data[selectedBook][sport].length,
      })),
    [selectedBook]
  );

  const pieData = useMemo(
    () =>
      markets
        .slice(0, 12) // limit legend items
        .map((m) => ({
          name: m,
          value: Math.floor(Math.random() * 100),
        })),
    [markets]
  );

  const pieColors = isDark
    ? ["#4ade80", "#22d3ee", "#facc15", "#fb7185", "#c084fc"]
    : ["#3b82f6", "#06b6d4", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <Container isDark={isDark}>
      <Header>
        <Title>Market Monitor</Title>
        <Filters>
          <Dropdown isDark={isDark}>
            <select
              value={selectedBook}
              onChange={(e) => {
                setSelectedBook(e.target.value);
                setSelectedSport(Object.keys(data[e.target.value])[0]);
              }}
            >
              {bookies.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <ChevronDown size={16} />
          </Dropdown>

          <Dropdown isDark={isDark}>
            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
            >
              {sports.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <ChevronDown size={16} />
          </Dropdown>
        </Filters>
      </Header>

      <ChartsRow>
        <ChartCard isDark={isDark}>
          <ChartTitle>Markets by Sport</ChartTitle>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <XAxis dataKey="sport" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="markets" fill={isDark ? "#4ade80" : "#3b82f6"} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard isDark={isDark}>
          <ChartTitle>Market Distribution</ChartTitle>
          <PieChartContainer>
            <ResponsiveContainer width="70%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={80}
                  label
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={pieColors[index % pieColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            {/* Scrollable Legend */}
            <LegendContainer isDark={isDark}>
              {pieData.map((entry, index) => (
                <LegendItem key={index} isDark={isDark}>
                  <ColorDot
                    style={{
                      backgroundColor: pieColors[index % pieColors.length],
                    }}
                  />
                  <span>{entry.name}</span>
                </LegendItem>
              ))}
            </LegendContainer>
          </PieChartContainer>
        </ChartCard>
      </ChartsRow>

      <TableContainer isDark={isDark}>
        <StyledTable isDark={isDark}>
          <thead>
            <tr>
              <th>Market</th>
              <th>Book</th>
              <th>Sport</th>
              <th>Volatility</th>
            </tr>
          </thead>
          <tbody>
            {markets.map((m, i) => (
              <tr key={i}>
                <td>{m}</td>
                <td>{selectedBook}</td>
                <td>{selectedSport}</td>
                <td>{(Math.random() * 10).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </StyledTable>
      </TableContainer>
    </Container>
  );
};

export default MarketMonitor;
