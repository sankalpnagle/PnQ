import { Box, Button, CircularProgress, Typography, alpha } from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import PropTypes from "prop-types";

const ComponentsHeader = ({ title, onSave = () => { }, loading, extraActions }) => {
  return (
    <Box
      sx={(theme) => ({
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: 1.5,
        py: 1,
        mb: 1,
        borderBottom: "1px solid",
        borderColor: alpha(theme.palette.divider, 0.12),
        background:
          theme.palette.mode === "dark"
            ? alpha(theme.palette.primary.main, 0.06)
            : alpha(theme.palette.primary.main, 0.03),
        borderLeft: "3px solid",
        borderLeftColor: "primary.main",
        position: "relative",
        "&::before": {
          content: '""',
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "3px",
          background: "var(--gradient-primary)",
          borderRadius: "0 2px 2px 0",
        },
      })}
    >
      <Typography
        variant="subtitle1"
        sx={{
          fontWeight: 700,
          fontSize: "0.9rem",
          color: "primary.main",
          letterSpacing: "0.2px",
        }}
      >
        {title}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {extraActions}
        <Button
          size="small"
          variant={loading ? "outlined" : "contained"}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.8rem",
            px: 2,
            borderRadius: "6px",
            ...(!loading && {
              background: "var(--gradient-primary)",
              "&:hover": {
                background: "var(--gradient-primary)",
                filter: "brightness(1.1)",
              },
            }),
          }}
          onClick={onSave}
          startIcon={
            loading ? (
              <CircularProgress size="0.9em" color="inherit" />
            ) : (
              <SaveOutlinedIcon sx={{ fontSize: "1rem" }} />
            )
          }
        >
          Save
        </Button>
      </Box>
    </Box>
  );
};

ComponentsHeader.propTypes = {
  title: PropTypes.string.isRequired,
  onSave: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  extraActions: PropTypes.node,
};

ComponentsHeader.defaultProps = {
  loading: false,
};

export default ComponentsHeader;
