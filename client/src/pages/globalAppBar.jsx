// GlobalAppBar.jsx
import { useState } from "react";
import ShieldRounded from "@mui/icons-material/ShieldRounded";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import NotificationsIcon from "@mui/icons-material/Notifications";
import sports_books from "../utils/sports_books.json";
import marketsData from "../utils/markets.json";

import {
  AppBarContainer,
  LogoWrapper,
  LogoIcon,
  CenterSection,
  DropdownContainer,
  DropdownButton,
  DropdownMenu,
  DropdownGrid,
  DropdownItem,
  RefreshIcon,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton
} from "../styles/globalAppBar";

export default function GlobalAppBar({ onRefresh }) {
  const [sportsOpen, setSportsOpen] = useState(false);
  const [sportsbooksOpen, setSportsbooksOpen] = useState(false);
  const [marketsOpen, setMarketsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <>
      <AppBarContainer>
        <LogoWrapper>
          <LogoIcon>
            <ShieldRounded />
          </LogoIcon>
          BoltWatch
        </LogoWrapper>

        <CenterSection>
          <DropdownContainer>
            <DropdownButton
              onMouseEnter={() => setSportsOpen(true)}
              onMouseLeave={() => setSportsOpen(false)}
            >
              Sports <KeyboardArrowDownIcon />
            </DropdownButton>

            <DropdownMenu
              isOpen={sportsOpen}
              onMouseEnter={() => setSportsOpen(true)}
              onMouseLeave={() => setSportsOpen(false)}
            >
              <DropdownGrid>
                {sports_books.sports.map((sport, i) => (
                  <DropdownItem key={i}>{sport}</DropdownItem>
                ))}
              </DropdownGrid>
            </DropdownMenu>
          </DropdownContainer>

          <DropdownContainer>
            <DropdownButton
              onMouseEnter={() => setSportsbooksOpen(true)}
              onMouseLeave={() => setSportsbooksOpen(false)}
            >
              Sportsbooks <KeyboardArrowDownIcon />
            </DropdownButton>

            <DropdownMenu
              isOpen={sportsbooksOpen}
              onMouseEnter={() => setSportsbooksOpen(true)}
              onMouseLeave={() => setSportsbooksOpen(false)}
            >
              <DropdownGrid>
                {sports_books.sportsbooks.map((book, i) => (
                  <DropdownItem key={i}>
                    {book.charAt(0).toUpperCase() + book.slice(1)}
                  </DropdownItem>
                ))}
              </DropdownGrid>
            </DropdownMenu>
          </DropdownContainer>

          <DropdownContainer>
            <DropdownButton
              onMouseEnter={() => setMarketsOpen(true)}
              onMouseLeave={() => setMarketsOpen(false)}
            >
              Markets <KeyboardArrowDownIcon />
            </DropdownButton>

            <DropdownMenu
              isOpen={marketsOpen}
              onMouseEnter={() => setMarketsOpen(true)}
              onMouseLeave={() => setMarketsOpen(false)}
            >
              <DropdownGrid>
                {Object.keys(marketsData).map((marketKey, i) => (
                  <DropdownItem key={i}>{marketKey}</DropdownItem>
                ))}
              </DropdownGrid>
            </DropdownMenu>
          </DropdownContainer>
        </CenterSection>

        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <RefreshIcon onClick={onRefresh} />
          <NotificationsIcon
            onClick={() => setNotificationsOpen(true)}
            style={{ cursor: "pointer" }}
          />
        </div>
      </AppBarContainer>

      {/* Simple modal, no telegram logic */}
      {notificationsOpen && (
        <ModalOverlay onClick={() => setNotificationsOpen(false)}>
          <ModalContent
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "400px",
              background: "white",
              borderRadius: "8px",
              padding: "0"
            }}
          >
            <ModalHeader
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid #e0e0e0"
              }}
            >
              Notifications
            </ModalHeader>

            <ModalCloseButton
              onClick={() => setNotificationsOpen(false)}
              style={{ top: "12px", right: "12px" }}
            >
              ×
            </ModalCloseButton>

            <div style={{ padding: "20px", color: "#555", fontSize: "14px" }}>
              Notification settings will appear here.
            </div>
          </ModalContent>
        </ModalOverlay>
      )}
    </>
  );
}
