import PropTypes from "prop-types";
import { Paper, Box, ToggleButtonGroup, ToggleButton } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import FilterListIcon from "@mui/icons-material/FilterList";

const QuickFilters = ({ selectedFilter, onFilterChange }) => {
  return (
    <Paper variant="outlined" sx={{ p: 1.5 }}>
      <Box display="flex" alignItems="center" gap={2}>
        <Box display="flex" alignItems="center" gap={1}>
          <FilterListIcon color="primary" />
          <Box fontWeight={600} fontSize="0.9rem">
            Quick Filters:
          </Box>
        </Box>

        <ToggleButtonGroup
          value={selectedFilter}
          exclusive
          onChange={onFilterChange}
          size="small"
          color="primary"
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="top5">
            <TrendingUpIcon fontSize="small" sx={{ mr: 0.5 }} />
            Top 5
          </ToggleButton>
          <ToggleButton value="top10">
            <TrendingUpIcon fontSize="small" sx={{ mr: 0.5 }} />
            Top 10
          </ToggleButton>
          <ToggleButton value="least5">
            <TrendingDownIcon fontSize="small" sx={{ mr: 0.5 }} />
            Least 5
          </ToggleButton>
          <ToggleButton value="least10">
            <TrendingDownIcon fontSize="small" sx={{ mr: 0.5 }} />
            Least 10
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
    </Paper>
  );
};

QuickFilters.propTypes = {
  selectedFilter: PropTypes.string.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};

export default QuickFilters;
