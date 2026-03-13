import { Button, Snackbar, Alert, useTheme } from "@mui/material";
import { useState } from "react";
import PropTypes from "prop-types";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import { checkStatus } from "../../api/manualSendMail/manualSendMail";

const CheckStatus = ({ clientId = "" }) => {
  const theme = useTheme();

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const handleClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const onClick = async () => {
    try {
      const { status, message } = await checkStatus(clientId);
      setSnackbar({
        open: true,
        message: message || "No message returned",
        severity: status ? "success" : "warning",
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Something went wrong!",
        severity: "error",
      });
    }
  };

  return (
    <>
      <Button
        size="small"
        onClick={onClick}
        variant="outlined"
        startIcon={<TrackChangesIcon />}
      >
        Check Status
      </Button>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleClose}
          severity={snackbar.severity}
          sx={{
            width: "100%",
            bgcolor:
              snackbar.severity === "success"
                ? theme.palette.success.main
                : snackbar.severity === "error"
                ? theme.palette.error.main
                : snackbar.severity === "warning"
                ? theme.palette.warning.main
                : theme.palette.info.main,
            color: theme.palette.getContrastText(
              theme.palette.background.paper
            ),
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

CheckStatus.propTypes = {
  clientId: PropTypes.string,
};

export default CheckStatus;
