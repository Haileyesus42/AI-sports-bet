import {
  HomeRounded,
  NotificationsActiveRounded,
  SportsSoccerRounded,
  LightModeRounded,
  LogoutRounded,
  DarkModeRounded,
  ShieldRounded,
} from "@mui/icons-material";
import { Link } from "react-router-dom";
import { Activity } from "lucide-react";
import {MenuContainer, Flex, LogoIcon, Element, NavText, HR, ToggleButton} from "../styles/sidebar"



const Sidebar = ({ menuOpen, setMenuOpen, setDarkMode, darkMode }) => {
  const menuItems = [
      { link: "/dashboard", name: "Dashboard", icon: <HomeRounded /> },
      { link: "/market-monitor", name: "Market Monitor", icon: <Activity size={18} /> },
      { link: "/tracked-bets", name: "TrackedBets", icon: <SportsSoccerRounded /> },
      { link: "/alert", name: "Alert", icon: <NotificationsActiveRounded /> }
    ];

  const buttonItems = [
    {
      fun: () => {
        setDarkMode(!darkMode);
        console.log("Dark mode:", !darkMode); // Debug log
      },
      name: darkMode ? "Light Mode" : "Dark Mode",
      icon: darkMode ? <LightModeRounded /> : <DarkModeRounded />,
    },
    { 
      fun: () => console.log("Logout"), 
      name: "Logout", 
      icon: <LogoutRounded /> 
    },
  ];

  return (
    <MenuContainer menuOpen={menuOpen} id="sidebar">
      <Link to="/profile" style={{ textDecoration: "none" }}>
        <Flex>
          <LogoIcon menuOpen={menuOpen}>
            <ShieldRounded />
          </LogoIcon>
        </Flex>
      </Link>

      {menuItems.map((item, index) => (
        <Link to={item.link} key={index} style={{ textDecoration: "none" }}>
          <Element>
            {item.icon}
            <NavText menuOpen={menuOpen}>{item.name}</NavText>
          </Element>
        </Link>
      ))}

      <HR />

      {buttonItems.map((btn, index) => (
        <Element key={index} onClick={btn.fun}>
          {btn.icon}
          <NavText menuOpen={menuOpen}>{btn.name}</NavText>
        </Element>
      ))}

      <ToggleButton
        menuOpen={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        {menuOpen ? "«" : "»"}
      </ToggleButton>
    </MenuContainer>
  );
};

export default Sidebar;