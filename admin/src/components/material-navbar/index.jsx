import * as React from "react";
import { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CircularProgress, Switch } from "@mui/material";
import { motion } from "framer-motion";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import Menu from "@mui/material/Menu";
import AccountCircle from "@mui/icons-material/AccountCircle";
import PersonIcon from "@mui/icons-material/Person";
import UndoIcon from "@mui/icons-material/Undo";
import AspectRatioIcon from "@mui/icons-material/AspectRatio";
import SearchIcon from "@mui/icons-material/Search";

//**  context
import { ResearchContext } from "../../context/ContextProvider";
import { getInitials } from "../../utils/getInitialName";

import { useNavList } from "./useNavList";
import Settings from "./Settings";
import PerceptionLogo from "../../@core/pAndQ";
import Notifications from "./Notifications";
import CourseMenu from "./CourseMenu";
import ThemeToggle from "../../screen-components/user-settings/ModeToggle";
import HeaderColorPicker from "../../screen-components/user-settings/HeaderColorPicker";
import GlobalSearchModal from "./GlobalSearchModal";
import { useThemeContext } from "../../context/ThemeContext";
import useStore from "../../store/store";
import BaseDateRangePicker from "../../@core/MUI-Core/BaseDateRangePicker";

const labelWrapper = {
  display: "flex",
  alignItems: "center",
  gap: 4,
  width: 170,
};

const PNQMotionLogo = () => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    transition={{ type: "spring", stiffness: 400, damping: 10 }}
  >
    <PerceptionLogo />
  </motion.div>
);

export default function MainNav() {
  const navigate = useNavigate();
  const {
    handleLogout,
    keepMeBack,
    setKeepMeBack,
    isFullscreen,
    screenPermissions,
  } = useContext(ResearchContext);
  const { gradient, themeColors } = useThemeContext();
  const userName = localStorage.getItem("sweetName");

  const { navList } = useNavList();
  const { globalDateRange, setGlobalDateRange } = useStore();

  // ** state variables
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [searchModalOpen, setSearchModalOpen] = React.useState(false);

  // * vars
  const userToken = localStorage.getItem("user");
  const location = useLocation();
  const isMenuOpen = Boolean(anchorEl);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const [logoutLoading, setLogoutLoading] = React.useState(false);
  const handleManualLogout = async () => {
    try {
      setLogoutLoading(true);
      handleMenuClose();
      await handleLogout();
      if (keepMeBack) {
        localStorage.setItem("whereIWas", location.pathname);
      }
    } catch (error) {
      handleMenuClose();
      if (keepMeBack) {
        localStorage.setItem("whereIWas", location.pathname);
      }
    } finally {
      setLogoutLoading(false);
    }
  };

  const menuId = "primary-search-account-menu";
  const renderMenu = (
    <Menu
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      id={menuId}
      keepMounted
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      open={isMenuOpen}
      onClose={handleMenuClose}
      sx={{
        mt: 1,
        "& .MuiPaper-root": {
          borderRadius: "12px",
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0 8px 32px rgba(0, 0, 0, 0.4)"
              : "0 8px 32px rgba(0, 0, 0, 0.15)",
          border: (theme) =>
            theme.palette.mode === "dark"
              ? "1px solid rgba(255, 255, 255, 0.1)"
              : "1px solid rgba(0, 0, 0, 0.1)",
          minWidth: 200,
        },
      }}
    >
      <Settings labelWrapper={labelWrapper} />
      <MenuItem>
        <span style={labelWrapper}>
          {" "}
          <UndoIcon fontSize="1em" />
          Bring Me Back{" "}
        </span>
        <Switch
          size="small"
          checked={keepMeBack}
          onChange={(e) => setKeepMeBack(e.target.checked)}
        />
      </MenuItem>
      <MenuItem>
        <span style={labelWrapper}>
          <AspectRatioIcon fontSize="1em" />
          Allow Resize Table
        </span>
        <Switch checked size="small" />
      </MenuItem>
      <MenuItem
        onClick={handleManualLogout}
        sx={{ fontSize: "1em" }}
        disabled={logoutLoading}
      >
        <span style={labelWrapper}>
          {logoutLoading ? (
            <CircularProgress size={"1em"} />
          ) : (
            <PersonIcon fontSize="1em" />
          )}
          Log out
        </span>
      </MenuItem>
    </Menu>
  );

  const activeTabTitle = navList.find(
    (item) => item.path === location.pathname,
  )?.title;

  return (
    <Box
      sx={{
        display: isFullscreen ? "none" : "",
        margin: "0px 14px 0 14px",
        pt: 1,
        boxShadow: (theme) =>
          theme.palette.mode === "dark"
            ? "0px 4px 20px rgba(0, 0, 0, 0.4)"
            : "0px 4px 20px rgba(0, 0, 0, 0.15)",
        borderRadius: "12px",
        overflow: "hidden",
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background:
            themeColors.length > 1
              ? gradient
              : (theme) => theme.palette.primary.main,
          transition: "all 0.3s ease",
          borderBottom: (theme) =>
            theme.palette.mode === "dark"
              ? "1px solid rgba(255, 255, 255, 0.1)"
              : "1px solid rgba(0, 0, 0, 0.1)",
        }}
      >
        {userToken && (
          <Toolbar
            sx={{
              minHeight: { xs: 56, sm: 64 },
              display: "flex",
              alignItems: "center",
              px: { xs: 1, sm: 2 },
            }}
          >
            {/* LEFT: menu + logo grouped so they align together */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {/* keep CourseMenu in a wrapper to control alignment if it contains an IconButton */}
              <Box sx={{ display: "flex", alignItems: "center", zIndex: 9999 }}>
                <CourseMenu />
              </Box>

              {/* logo wrapper — ensures vertical centering, prevents baseline shift */}
              <Box
                onClick={() => navigate("/")}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  height: 40,
                  lineHeight: 0,
                  ml: 0.5,
                  padding: "8px",
                  borderRadius: "8px",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    transform: "scale(1.05)",
                  },
                  "& svg": {
                    display: "block",
                    height: "100%",
                    width: "auto",
                  },
                }}
              >
                <PNQMotionLogo />
              </Box>
            </Box>

            {/* spacer pushes following content to the right */}
            <Box sx={{ flexGrow: 1 }} />

            {/* RIGHT: controls group */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography
                component="button"
                sx={{
                  all: "unset",
                  cursor: "pointer",
                  fontSize: "1em",
                  letterSpacing: "0.5px",
                  color: "primary.contrastText",
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                  lineHeight: 1,
                  padding: "8px 16px",
                  borderRadius: "20px",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  },
                }}
                onClick={() => window.location.reload()}
              >
                {activeTabTitle}
              </Typography>

              {/* <BaseDateRangePicker
                value={globalDateRange}
                onChange={(value) => setGlobalDateRange(value)}
                showTime={false}
                sx={{
                  color: "primary.contrastText",
                }}
              /> */}

              <IconButton
                size="small"
                onClick={() => setSearchModalOpen(true)}
                sx={{
                  color: "primary.contrastText",
                  fontSize: "0.9em",
                  width: 36,
                  height: 36,
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid rgba(255,255,255,0.3)",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(10px)",
                  p: 0,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.2)",
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
                    borderColor: "rgba(255,255,255,0.5)",
                  },
                }}
                disableRipple
                title="Global Search"
              >
                <SearchIcon fontSize="small" />
              </IconButton>

              <ThemeToggle />
              <HeaderColorPicker />
              {screenPermissions?.Dump && <Notifications />}

              <IconButton
                size="small"
                edge="end"
                aria-controls={menuId}
                aria-haspopup="true"
                onClick={handleProfileMenuOpen}
                sx={{
                  color: "primary.contrastText",
                  fontSize: "0.9em",
                  width: 36,
                  height: 36,
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid rgba(255,255,255,0.3)",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(10px)",
                  p: 0,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.2)",
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
                    borderColor: "rgba(255,255,255,0.5)",
                  },
                }}
                disableRipple
              >
                {userName ? getInitials(userName) : <AccountCircle />}
              </IconButton>
            </Box>
          </Toolbar>
        )}
      </AppBar>

      {userToken && renderMenu}
      <GlobalSearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </Box>
  );
}
