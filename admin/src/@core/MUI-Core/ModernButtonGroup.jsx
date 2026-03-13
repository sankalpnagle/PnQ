import React from "react";
import PropTypes from "prop-types";
import { Box, Button, Divider, useTheme } from "@mui/material";

const ActionGroupWrapper = ({ buttons = [], children }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        border: `1px solid ${theme.palette.primary.light}`,
        borderRadius: "12px",
        overflow: "hidden",
        backgroundColor: theme.palette.background.paper,
        flexWrap: "wrap",
      }}
    >
      {buttons.map(({ label, onClick, icon }, index) => (
        <React.Fragment key={label}>
          {index > 0 && (
            <Divider orientation="vertical" flexItem sx={{ opacity: 0.3 }} />
          )}
          <Button
            size="small"
            variant="text"
            onClick={onClick}
            startIcon={icon}
            sx={{
              borderRadius: 0,
              paddingX: 2,
              color: theme.palette.primary.main,
              fontWeight: 600,
              fontSize: "0.85rem",
              textTransform: "none",
              "&:hover": {
                backgroundColor: theme.palette.action.hover,
              },
            }}
          >
            {label}
          </Button>
        </React.Fragment>
      ))}

      {/* Divider between buttons and custom children */}
      {buttons.length > 0 && children && (
        <Divider orientation="vertical" flexItem sx={{ opacity: 0.3 }} />
      )}

      {/* Custom children passed from outside */}
      {children}
    </Box>
  );
};

ActionGroupWrapper.propTypes = {
  buttons: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      onClick: PropTypes.func,
      icon: PropTypes.node,
    })
  ),
  children: PropTypes.node,
};

export default ActionGroupWrapper;
