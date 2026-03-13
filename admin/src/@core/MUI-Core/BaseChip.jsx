import PropTypes from "prop-types";
import { Chip } from "@mui/material";

const BaseChip = ({
  label,
  color = "default",
  variant = "outlined",
  size = "small",
  icon = null,
  sx = {},
}) => {
  return (
    <Chip
      label={label}
      color={color}
      variant={variant}
      size={size}
      icon={icon}
      sx={{
        fontWeight: 500,
        textTransform: "capitalize",
        ...sx,
      }}
    />
  );
};

BaseChip.propTypes = {
  label: PropTypes.string.isRequired,
  color: PropTypes.oneOf([
    "default",
    "primary",
    "secondary",
    "error",
    "info",
    "success",
    "warning",
  ]),
  variant: PropTypes.oneOf(["filled", "outlined"]),
  size: PropTypes.oneOf(["small", "medium"]),
  icon: PropTypes.node,
  sx: PropTypes.object,
};

export default BaseChip;
