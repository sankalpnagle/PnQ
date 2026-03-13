import { useState } from "react";
import { Settings } from "@mui/icons-material";
import { Box, IconButton, Menu, MenuItem } from "@mui/material";
import PropTypes from "prop-types";

const Qc1Layout = ({
  selectedLayout = "",
  setSelectedLayout = () => {},
  screen = "",
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (option) => {
    setSelectedLayout(option);
    localStorage.setItem(screen, option);
    handleClose();
  };

  return (
    <Box>
      {/* Settings Icon */}
      <IconButton size="small" onClick={handleClick}>
        <Settings />
      </IconButton>

      {/* Menu */}
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        {/* Menu Items */}
        <MenuItem
          onClick={() => handleMenuItemClick("Standard")}
          selected={selectedLayout === "Standard"}
        >
          Standard
        </MenuItem>
        <MenuItem
          onClick={() => handleMenuItemClick("Compact")}
          selected={selectedLayout === "Compact"}
        >
          Compact
        </MenuItem>
      </Menu>
    </Box>
  );
};

Qc1Layout.propTypes = {
  selectedLayout: PropTypes.string, // selectedLayout is a string
  setSelectedLayout: PropTypes.func, // setSelectedLayout is a function
  screen: PropTypes.string, // screen is a string
};
export default Qc1Layout;
