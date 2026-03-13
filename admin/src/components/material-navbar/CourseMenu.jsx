import {
  Box,
  IconButton,
  Menu,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from "@mui/material";

import { useState, useContext } from "react";
import { useNavList } from "./useNavList";
import { useNavigate } from "react-router-dom";
import { ResearchContext } from "../../context/ContextProvider";
import MenuIcon from "@mui/icons-material/Menu";
import { generateSSOToken } from "../../api/sso";
import { snack } from "../../@core/providers/SnackProvider";
import { SettingsBackupRestoreOutlined } from "@mui/icons-material";
// import toast from "react-hot-toast";

const groupCourses = (navList) => {
  const grouped = {};
  for (const course of navList) {
    const group = course.group || "Other";
    if (!grouped[group]) grouped[group] = [];
    grouped[group].push(course);
  }
  return grouped;
};

const CourseMenu = () => {
  const { navList = [] } = useNavList();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const { unsavedChanges } = useContext(ResearchContext);
  const grouped = groupCourses(navList);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleItemClick = async (item, e) => {
    e.preventDefault();

    // Check if item is external (Excel Collation)
    if (item.isExternal) {
      try {
        const response = await generateSSOToken();

        if (response?.token && response?.redirectUrl) {
          // Redirect to external app with SSO token (ensure token is encoded)
          let redirectUrl = response.redirectUrl;
          try {
            const url = new URL(redirectUrl);
            // ensure path ends with sso-callback (backend expects /sso-callback)
            const parts = url.pathname.split("/").filter(Boolean);
            if (parts.length > 0) {
              const last = parts[parts.length - 1];
              if (last === "sso") parts[parts.length - 1] = "sso-callback";
              else if (last !== "sso-callback") parts.push("sso-callback");
              url.pathname = "/" + parts.join("/");
            } else {
              url.pathname = "/sso-callback";
            }
            url.searchParams.set("token", response.token);
            redirectUrl = url.toString();
          } catch (err) {
            // fallback for relative URLs or invalid URL constructor
            // adjust path to use /sso-callback
            let base = response.redirectUrl || redirectUrl;
            if (base.endsWith("/sso"))
              base = base.replace(/\/sso\/?$/, "/sso-callback");
            else if (base.endsWith("/")) base = base + "sso-callback";
            else if (!base.endsWith("sso-callback"))
              base = base + "/sso-callback";
            const sep = base.includes("?") ? "&" : "?";
            redirectUrl = `${base}${sep}token=${encodeURIComponent(
              response.token,
            )}`;
          }
          console.log("Opening SSO redirect:", redirectUrl);
          window.open(redirectUrl, "_blank");
          handleClose();
        } else {
          snack.error("Failed to generate SSO token");
        }
      } catch (error) {
        snack.error("Error generating SSO token");
      }
      return;
    }

    // Normal navigation for internal routes
    if (unsavedChanges) {
      if (window.confirm("Are you sure you want to leave this page?")) {
        navigate(item.path);
        handleClose();
      }
    } else {
      navigate(item.path);
      handleClose();
    }
  };

  const isOpen = Boolean(anchorEl);

  return (
    <>
      <IconButton
        onClick={handleOpen}
        sx={{
          color: "primary.contrastText",
          width: 36,
          height: 36,
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(255,255,255,0.3)",
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(10px)",
          transition: "all 0.3s ease",
          "&:hover": {
            backgroundColor: "rgba(255,255,255,0.2)",
            transform: "translateY(-2px)",
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
            borderColor: "rgba(255,255,255,0.5)",
          },
        }}
      >
        <MenuIcon />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={isOpen}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
        sx={{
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
            minWidth: 350,
            maxWidth: 500,
            maxHeight: "80vh",
            overflowY: "auto",
            mt: 1,
            p: 1,
          },
        }}
      >
        {Object.entries(grouped).map(([groupName, groupItems], groupIndex) => (
          <Box
            key={groupName}
            sx={{ mb: groupIndex < Object.keys(grouped).length - 1 ? 2 : 0 }}
          >
            {/* Group Header */}
            {groupName !== "Other" && (
              <Typography
                variant="subtitle2"
                sx={{
                  px: 2,
                  py: 1,
                  color: "primary.main",
                  fontWeight: 600,
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  mb: 1,
                }}
              >
                {groupName}
              </Typography>
            )}

            {/* Group Items */}
            <List sx={{ py: 0 }}>
              {groupItems.map((item) => (
                <ListItem
                  key={item.id}
                  onClick={(e) => handleItemClick(item, e)}
                  sx={{
                    borderRadius: "8px",
                    margin: "2px 4px",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      backgroundColor: "primary.main",
                      color: "primary.contrastText",
                      transform: "translateX(4px)",
                      "& .MuiListItemIcon-root": {
                        color: "primary.contrastText",
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 40,
                      color: "text.secondary",
                      transition: "color 0.3s ease",
                    }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "action.hover",
                        fontSize: "1.1rem",
                      }}
                    >
                      {item.icon}
                    </Box>
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    sx={{
                      color: "text.primary",
                      "& .MuiListItemText-primary": {
                        fontWeight: 500,
                        fontSize: "0.9rem",
                        letterSpacing: "0.5px",
                      },
                    }}
                  />
                </ListItem>
              ))}
            </List>

            {/* Divider between groups */}
            {groupIndex < Object.keys(grouped).length - 1 && (
              <Divider sx={{ mt: 1, mb: 1 }} />
            )}
          </Box>
        ))}
      </Menu>
    </>
  );
};

export default CourseMenu;
