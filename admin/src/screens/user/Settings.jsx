import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import MenuBar from "../../screen-components/user-settings/MenuBar";
import RenderComponent from "../../screen-components/user-settings/RenderComponent";

const navItems = [
  "Theme",
  "My Client",
  "Client Priority",
  "Date Selection",
  "QC",
  "Common Settings",
  "Masters Settings",
  "Help",
];
const Settings = () => {
  const navigate = useNavigate();
  const [selectedMenu, setSelectedMenu] = useState("Theme");

  return (
    <Box sx={{ mx: 1, mt: 1 }}>
      {/* header */}
      <Typography
        sx={{
          px: 0.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "primary.main",
          borderRadius: "3px",
        }}
        component={"div"}
      >
        <Typography
          variant="h4"
          sx={{
            color: "primary.contrastText",
            letterSpacing: "1px",
            textTransform: "uppercase",
          }}
          fontSize={"1em"}
        >
          Setting
        </Typography>
        <IconButton
          onClick={() => navigate("/")}
          sx={{ color: "primary.contrastText" }}
        >
          <CloseIcon />
        </IconButton>
      </Typography>
      {/* main content */}
      <Box
        sx={{
          border: "1px solid var(--border)",
          borderRadius: "3px",
          width: "100%",
          mt: 1,
          display: "flex",
        }}
      >
        {/* nav bar */}
        <Box sx={{ width: "15%", overflowY: "scroll" }}>
          <MenuBar
            menuItems={navItems}
            selectedMenu={selectedMenu}
            setSelectedMenu={setSelectedMenu}
          />
        </Box>
        {/* content */}
        <Box sx={{ width: "70%" }}>
          <RenderComponent menu={selectedMenu} />
        </Box>
      </Box>
    </Box>
  );
};

export default Settings;
