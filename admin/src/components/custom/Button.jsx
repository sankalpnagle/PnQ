import PropTypes from "prop-types";
import { Button as MUIButton, CircularProgress } from "@mui/material";

export default function Button({
  btnText,
  onClick,
  isLoading,
  icon,
  isDanger,
  type,
}) {
  return (
    <MUIButton
      size="small"
      variant="contained"
      color={isDanger ? "error" : "primary"}
      onClick={onClick}
      type={type}
      disabled={isLoading}
      startIcon={icon}
      sx={{
        mt: 2,
        px: 3,
        fontSize: "0.9rem",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      }}
    >
      {isLoading ? <CircularProgress size={20} color="inherit" /> : btnText}
    </MUIButton>
  );
}

Button.propTypes = {
  btnText: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  icon: PropTypes.element,
  isDanger: PropTypes.bool,
  type: PropTypes.string,
};
