import { useState } from "react";
import styled, { ThemeProvider } from "styled-components";
import Sidebar from "./pages/sidebar";
import Dashboard from "./pages/dashboard";
import GlobalAppBar from "./pages/globalAppBar";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MarketMonitor from "./pages/marketMonitor"
import TrackedBets from "./pages/trackBets";


const Container = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  overflow: hidden;
  position: relative;
`;

// Sidebar wrapper with fixed width
const SidebarWrapper = styled.div`
  flex-shrink: 0;
  width: ${({ menuOpen }) => (menuOpen ? "230px" : "80px")};
  min-width: ${({ menuOpen }) => (menuOpen ? "230px" : "80px")};
  transition: width 0.3s ease;
  height: 100%;
  overflow: hidden;
  border-right: 1px solid ${({ theme }) => theme.text_secondary}22;
`;

// Main content next to sidebar
const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  height: 100%;
  overflow: hidden;
`;

// Page content below AppBar
const PageContent = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
  width: 100%;
`;

// For dark theme
const darkTheme = {
  bgPrimary: "linear-gradient(135deg, #0c0f1a, #101426, #161a2a)",
  bgSecondary: "rgba(17, 21, 28, 0.8)",
  textPrimary: "#e0e0e0",
  textSecondary: "#94a3b8",
  primary: "#34d399",
  border: "rgba(255, 255, 255, 0.1)",
  inputBg: "rgba(26, 31, 41, 0.8)",
  inputBorder: "rgba(120, 120, 120, 0.3)",
  cardBg: "linear-gradient(145deg, #1b1f2b, #161b23)",
  cardBorder: "rgba(255, 255, 255, 0.05)",
  tableHeader: "linear-gradient(90deg, #1a1f29, #161b23)",
  hover: "rgba(27, 33, 44, 0.8)",
  scrollbarTrack: "rgba(255, 255, 255, 0.05)",
  scrollbarThumb: "#34d399"
};

// For light theme
const lightTheme = {
  bgPrimary: "linear-gradient(135deg, #f8fafc, #f1f5f9, #e2e8f0)",
  bgSecondary: "rgba(255, 255, 255, 0.8)",
  textPrimary: "#334155",
  textSecondary: "#64748b",
  primary: "#059669",
  border: "rgba(0, 0, 0, 0.1)",
  inputBg: "rgba(255, 255, 255, 0.9)",
  inputBorder: "rgba(100, 116, 139, 0.3)",
  cardBg: "linear-gradient(145deg, #ffffff, #f8fafc)",
  cardBorder: "rgba(0, 0, 0, 0.05)",
  tableHeader: "linear-gradient(90deg, #f1f5f9, #e2e8f0)",
  hover: "rgba(241, 245, 249, 0.8)",
  scrollbarTrack: "rgba(0, 0, 0, 0.05)",
  scrollbarThumb: "#059669"
};

function AppContent() {
  const [darkMode, setDarkMode] = useState(false);
  const [menuOpen, setMenuOpen] = useState(true);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedPage, setSelectedPage] = useState("page1");

  return (
    <ThemeProvider theme={darkMode ? darkTheme : lightTheme}>
      <BrowserRouter>
        <Container>
          {/* Sidebar section */}
          <SidebarWrapper menuOpen={menuOpen}>
            <Sidebar
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
              darkMode={darkMode}
              setDarkMode={setDarkMode}
            />
          </SidebarWrapper>

          {/* Main section */}
          <MainContent>
            <GlobalAppBar
              selectedCamera={selectedCamera}
              setSelectedCamera={setSelectedCamera}
              selectedPage={selectedPage}
              setSelectedPage={setSelectedPage}
            />

            <PageContent>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tracked-bets" element={<TrackedBets />} />
                <Route path="/market-monitor" element={<MarketMonitor />} />
                <Route path="/search" element={<div>Search Page</div>} />
                <Route path="/favorite" element={<div>Favorite Page</div>} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </PageContent>
          </MainContent>
        </Container>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default function App() {
  return <AppContent />;
}
