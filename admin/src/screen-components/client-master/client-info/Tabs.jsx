import PropTypes from "prop-types";
import { Tabs, Tab, Box, alpha } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";

function ClientDetailTabs({ value, setValue }) {
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Box
      sx={(theme) => ({
        width: "100%",
        mb: 1,
        borderBottom: "2px solid",
        borderColor: "divider",
        background:
          theme.palette.mode === "dark"
            ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.06)} 0%, ${alpha(theme.palette.primary.light, 0.06)} 100%)`
            : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, ${alpha(theme.palette.primary.light, 0.03)} 100%)`,
      })}
    >
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="client detail tabs"
        textColor="primary"
        indicatorColor="primary"
        sx={{
          minHeight: 42,
          "& .MuiTabs-indicator": {
            height: 3,
            borderRadius: "3px 3px 0 0",
            background: "var(--gradient-primary)",
          },
        }}
      >
        <Tab
          icon={<InfoOutlinedIcon sx={{ fontSize: "1.1rem" }} />}
          iconPosition="start"
          label="Info"
          sx={{
            fontSize: "0.85rem",
            fontWeight: 600,
            minHeight: 42,
            textTransform: "none",
            letterSpacing: "0.3px",
            gap: 0.5,
            transition: "all 0.2s ease",
            "&.Mui-selected": {
              fontWeight: 700,
            },
          }}
        />
        <Tab
          icon={
            <AdminPanelSettingsOutlinedIcon sx={{ fontSize: "1.1rem" }} />
          }
          iconPosition="start"
          label="Permission"
          sx={{
            fontSize: "0.85rem",
            fontWeight: 600,
            minHeight: 42,
            textTransform: "none",
            letterSpacing: "0.3px",
            gap: 0.5,
            transition: "all 0.2s ease",
            "&.Mui-selected": {
              fontWeight: 700,
            },
          }}
        />
      </Tabs>
    </Box>
  );
}

ClientDetailTabs.propTypes = {
  value: PropTypes.number.isRequired,
  setValue: PropTypes.func.isRequired,
};

export default ClientDetailTabs;
