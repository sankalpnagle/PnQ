// components/SnackProvider.jsx
import { Snackbar, Alert } from "@mui/material";
import { useState, useCallback } from "react";
import { useTheme } from "@mui/material/styles";

let showSnackbar; // will be assigned later

export const SnackProvider = ({ children }) => {
  const theme = useTheme();
  const [snack, setSnack] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const handleClose = useCallback(() => {
    setSnack((prev) => ({ ...prev, open: false }));
  }, []);

  // Assign global function
  showSnackbar = (message, severity = "info") => {
    setSnack({ open: true, message, severity });
  };

  return (
    <>
      {children}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleClose}
          severity={snack.severity}
          variant="filled"
          sx={{
            bgcolor: theme.palette[snack.severity].main,
            color: theme.palette[snack.severity].contrastText,
          }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </>
  );
};

// Singleton-style API
export const snack = {
  success: (msg) => showSnackbar && showSnackbar(msg, "success"),
  error: (msg) => showSnackbar && showSnackbar(msg, "error"),
  info: (msg) => showSnackbar && showSnackbar(msg, "info"),
  warning: (msg) => showSnackbar && showSnackbar(msg, "warning"),
};
