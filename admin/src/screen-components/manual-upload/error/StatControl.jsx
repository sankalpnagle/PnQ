import PropTypes from "prop-types";
import { Box, Button } from "@mui/material";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import { useState } from "react";
import StatsModal from "./StatsModal";

const StatControl = ({ stats = [] }) => {
  const [open, setOpen] = useState(false);
  return (
    <Box>
      <Button
        startIcon={<BarChartRoundedIcon />}
        variant="outlined"
        onClick={() => setOpen(true)}
      >
        Check Stats
      </Button>
      <StatsModal
        open={open}
        onClose={() => setOpen(false)}
        stats={stats}
        // setFromDate={setFromDate}
      />
    </Box>
  );
};

StatControl.propTypes = {
  stats: PropTypes.array,
  //   setFromDate: PropTypes.func,
};

export default StatControl;
