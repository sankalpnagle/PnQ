import PropTypes from "prop-types";
import { Button, Snackbar } from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import StatTable from "../../../qc1/components/StatTable";
import { useState } from "react";

const StatsTable = ({ snackbar, setSnackbar, statsData }) => {
  const [showStats, setShowStats] = useState(false);
  const handleClose = () => setShowStats(false);
  const handleCloseSnackbar = () =>
    setSnackbar({ open: false, message: "", severity: "success" });
  return (
    <>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={7000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MuiAlert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}{" "}
          <Button onClick={() => setShowStats(true)}>
            Click to see Stats.
          </Button>
        </MuiAlert>
      </Snackbar>
      <StatTable open={showStats} onClose={handleClose} data={statsData} />
    </>
  );
};

StatsTable.propTypes = {
  snackbar: PropTypes.shape({
    open: PropTypes.bool.isRequired,
    message: PropTypes.string.isRequired,
    severity: PropTypes.oneOf(["success", "error", "warning", "info"])
      .isRequired,
  }).isRequired,
  setSnackbar: PropTypes.func.isRequired,
  statsData: PropTypes.arrayOf(
    PropTypes.shape({
      // Adjust fields based on your StatTable data
      name: PropTypes.string,
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    })
  ),
};
export default StatsTable;
