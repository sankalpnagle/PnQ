import PropTypes from "prop-types";
import { ButtonGroup, Button } from "@mui/material";

const BaseButtonGroupTabs = ({
  tabs,
  activeTab,
  onTabChange,
  variant = "outlined",
  color = "primary",
  size = "medium",
  orientation = "horizontal",
  fullWidth = false,
}) => {
  return (
    <ButtonGroup
      variant={variant}
      color={color}
      size={size}
      orientation={orientation}
      fullWidth={fullWidth}
    >
      {tabs.map(({ label, icon: Icon }, index) => (
        <Button
          key={index}
          onClick={() => onTabChange(index)}
          startIcon={Icon ? <Icon /> : null}
          variant={activeTab === index ? "contained" : variant}
        >
          {label}
        </Button>
      ))}
    </ButtonGroup>
  );
};

BaseButtonGroupTabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.elementType,
    })
  ).isRequired,
  activeTab: PropTypes.number.isRequired,
  onTabChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(["text", "outlined", "contained"]),
  color: PropTypes.oneOf([
    "inherit",
    "primary",
    "secondary",
    "success",
    "error",
    "info",
    "warning",
  ]),
  size: PropTypes.oneOf(["small", "medium", "large"]),
  orientation: PropTypes.oneOf(["horizontal", "vertical"]),
  fullWidth: PropTypes.bool,
};

export default BaseButtonGroupTabs;
