import * as React from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PropTypes from "prop-types";
import { snack } from "../../../@core/providers/SnackProvider";
import { insertArticleToAiMailer } from "../../../api/manualSendMail/manualSendMail";

export default function InsertArticleModal({ open, onClose, clientId }) {
  const [articleId, setArticleId] = React.useState("");
  const [mediaType, setMediaType] = React.useState("print");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const mediaTypeOptions = [
    { value: "print", label: "Print" },
    { value: "online", label: "Online" },
  ];

  const validateForm = () => {
    if (!articleId.trim()) {
      setError("Article ID is required");
      return false;
    }

    if (!clientId) {
      setError("Client ID is required");
      return false;
    }

    const parsedId = Number(articleId.trim());
    if (isNaN(parsedId) || parsedId <= 0) {
      setError("Please enter a valid article ID");
      return false;
    }

    setError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        id: Number(articleId.trim()),
        mediaType,
        clientId,
      };

      const response = await insertArticleToAiMailer(payload);

      // Handle the specific API response structure
      const apiStatus = response?.apiStatus;
      const statusCode = apiStatus?.statusCode;
      const message =
        apiStatus?.message || response?.message || "Failed to insert article";

      if (statusCode === -1) {
        // Article already exists case - show info message
        snack.info(message);
        handleClose();
      } else if (statusCode === 1 || response?.status === "success") {
        // Success case
        snack.success("Article inserted successfully!");
        handleClose();
      } else {
        // Error case
        setError(message);
        snack.error(message);
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to insert article";
      setError(errorMessage);
      snack.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setArticleId("");
    setMediaType("print");
    setError("");
    onClose();
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter" && !loading) {
      handleSubmit();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: (theme) =>
            `0 8px 32px ${
              theme.palette.mode === "dark"
                ? "rgba(0,0,0,0.6)"
                : "rgba(0,0,0,0.1)"
            }`,
        },
      }}
    >
      <DialogTitle
        sx={{
          background: "var(--gradient-primary)",
          color: "white",
          py: 2,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "success.main",
                boxShadow: "0 0 8px rgba(76, 175, 80, 0.5)",
              }}
            />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Insert Article
            </Typography>
          </Box>
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{
              color: "white",
              bgcolor: "rgba(255,255,255,0.1)",
              "&:hover": {
                bgcolor: "rgba(255,255,255,0.2)",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2.5 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
          }}
        >
          <Box
            sx={{
              p: 2,
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "grey.900" : "grey.50",
              borderRadius: 1.5,
              border: (theme) => `1px solid ${theme.palette.divider}`,
            }}
          >
            <TextField
              fullWidth
              label="Article ID"
              value={articleId}
              onChange={(e) => setArticleId(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              helperText="Enter the article ID or social feed ID"
              variant="outlined"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1,
                },
              }}
            />
          </Box>

          <Box
            sx={{
              p: 2,
              bgcolor: "var(--card)",
              borderRadius: 1.5,
              border: "1px solid var(--border)",
            }}
          >
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Media Type</InputLabel>
              <Select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value)}
                label="Media Type"
                sx={{
                  borderRadius: 1,
                }}
              >
                {mediaTypeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor:
                            option.value === "print"
                              ? "primary.main"
                              : "secondary.main",
                        }}
                      />
                      <Typography variant="body1">{option.label}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {error && (
            <Alert
              severity="error"
              sx={{
                mt: 1,
                borderRadius: 1.5,
                "& .MuiAlert-message": {
                  fontWeight: 500,
                },
              }}
              onClose={() => setError("")}
            >
              {error}
            </Alert>
          )}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2.5,
          bgcolor: "var(--card)",
          borderTop: "1px solid var(--border)",
        }}
      >
        <Button
          onClick={handleClose}
          disabled={loading}
          sx={{
            borderRadius: 1,
            px: 2,
            py: 1,
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={16} color="inherit" /> : null
          }
          sx={{
            borderRadius: 1,
            px: 2.5,
            py: 1,
            boxShadow: (theme) => `0 4px 12px ${theme.palette.primary.main}20`,
            "&:hover": {
              boxShadow: (theme) =>
                `0 6px 16px ${theme.palette.primary.main}30`,
            },
          }}
        >
          {loading ? "Inserting..." : "Insert Article"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

InsertArticleModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  clientId: PropTypes.string.isRequired,
};
