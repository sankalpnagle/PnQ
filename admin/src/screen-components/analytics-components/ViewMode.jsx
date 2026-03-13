import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { TableChart, BarChart } from "@mui/icons-material";
import PropTypes from "prop-types";

const ViewToggleButton = ({ viewMode, setViewMode }) => {
  const handleChange = (event, newView) => {
    if (newView !== null) {
      setViewMode(newView);
    }
  };

  return (
    <ToggleButtonGroup
      value={viewMode}
      exclusive
      onChange={handleChange}
      aria-label="view mode toggle"
      size="small"
      sx={{
        "& .MuiToggleButton-root": {
          px: 2,
          py: 1,
          "&:not(:first-of-type)": {
            borderLeft: "1px solid",
          },
        },
      }}
    >
      <ToggleButton
        value="table"
        aria-label="table view"
        size="small"
        sx={{ height: 30 }}
      >
        <TableChart sx={{ mr: 1 }} fontSize="small" />
        Table
      </ToggleButton>
      <ToggleButton
        value="chart"
        aria-label="chart view"
        size="small"
        sx={{ height: 30 }}
      >
        <BarChart sx={{ mr: 1 }} fontSize="small" />
        Chart
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

ViewToggleButton.propTypes = {
  viewMode: PropTypes.oneOf(["table", "chart"]).isRequired,
  setViewMode: PropTypes.func.isRequired,
};

export default ViewToggleButton;
