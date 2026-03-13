import PropTypes from "prop-types";
import { IconButton } from "@mui/material";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { BACKGROUND_COLORS } from "../constants/colors";

export default function FloatingToggleButton({ onClick }) {
  return (
    <IconButton
      onClick={onClick}
      sx={{
        position: "fixed",
        right: 20,
        top: "50%",
        transform: "translateY(-50%)",
        backgroundColor: BACKGROUND_COLORS.white,
        border: "1px solid var(--border)",
        boxShadow: 3,
        "&:hover": { backgroundColor: BACKGROUND_COLORS.paper },
        zIndex: 1000,
      }}
    >
      <SwapVertIcon />
    </IconButton>
  );
}

FloatingToggleButton.propTypes = {
  onClick: PropTypes.func,
};
