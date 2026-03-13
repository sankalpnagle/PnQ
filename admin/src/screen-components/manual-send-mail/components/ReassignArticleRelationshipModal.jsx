import * as React from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  Box,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PropTypes from "prop-types";
import { snack } from "../../../@core/providers/SnackProvider";
import { reassignArticleRelationship } from "../../../api/manualSendMail/manualSendMail";

export default function ReassignArticleRelationshipModal({
  open,
  onClose,
  clientId,
}) {
  const [sourceArticleId, setSourceArticleId] = React.useState("");
  const [destinationArticleId, setDestinationArticleId] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const validateForm = () => {
    if (!sourceArticleId.trim()) {
      setError("Source Article ID is required");
      return false;
    }

    if (!destinationArticleId.trim()) {
      setError("Destination Article ID is required");
      return false;
    }

    if (!clientId) {
      setError("Client ID is required");
      return false;
    }

    const parsedSourceId = Number(sourceArticleId.trim());
    const parsedDestinationId = Number(destinationArticleId.trim());

    if (isNaN(parsedSourceId) || parsedSourceId <= 0) {
      setError("Please enter a valid source article ID");
      return false;
    }

    if (isNaN(parsedDestinationId) || parsedDestinationId <= 0) {
      setError("Please enter a valid destination article ID");
      return false;
    }

    if (parsedSourceId === parsedDestinationId) {
      setError("Source and destination article IDs cannot be the same");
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
        clientId,
        sourceArticleId: Number(sourceArticleId.trim()),
        destinationArticleId: Number(destinationArticleId.trim()),
      };

      const response = await reassignArticleRelationship(payload);

      // Handle the specific API response structure
      const apiStatus = response?.apiStatus;
      const responseData = response?.responseData;

      // Extract status codes and messages
      const apiStatusCode = apiStatus?.statusCode;
      const responseStatusCode = responseData?.statusCode;
      const message =
        responseData?.message ||
        apiStatus?.message ||
        response?.message ||
        "Failed to reassign relationship";

      if (responseStatusCode === 1 && responseData?.data?.modified_count > 0) {
        // Success case - when changes were actually applied
        snack.success("Article relationship reassigned successfully!");
        handleClose();
      } else if (
        responseStatusCode === 1 &&
        responseData?.data?.matched_count === 0
      ) {
        // Special case - when source and destination already share the same relationshipId
        snack.info(message); // Using the message from responseData
        handleClose();
      } else if (apiStatusCode === 1 || response?.status === "success") {
        // General success case
        snack.success("Article relationship reassigned successfully!");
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
        "Failed to reassign relationship";
      setError(errorMessage);
      snack.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSourceArticleId("");
    setDestinationArticleId("");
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
              Reassign Article Relationship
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
              bgcolor: "var(--card)",
              borderRadius: 1.5,
              border: "1px solid var(--border)",
            }}
          >
            <TextField
              fullWidth
              label="Source Article ID"
              value={sourceArticleId}
              onChange={(e) => setSourceArticleId(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              helperText="Article whose latest relationshipId is considered the source"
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
            <TextField
              fullWidth
              label="Destination Article ID"
              value={destinationArticleId}
              onChange={(e) => setDestinationArticleId(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              helperText="Article whose latest relationshipId is considered the destination"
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
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
              <strong>Client ID:</strong> {clientId || "Not available"}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", display: "block", mb: 1 }}
            >
              All articles for this client with the source relationship will be
              updated to use the destination relationship
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontStyle: "italic",
                whiteSpace: "pre-line",
              }}
            >
              {`Example: \n\n`}
              <span
                style={{
                  backgroundColor: "rgba(253, 220, 49, 0.3)",
                  padding: "2px 6px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                }}
              >{`Then`}</span>
              {`\n\nSource: ABC.com\n\nAlso In: CDE.com, EFG.com\n\n`}
              <span
                style={{
                  backgroundColor: "rgba(253, 220, 49, 0.3)",
                  padding: "2px 6px",
                  borderRadius: "4px",
                  fontWeight: "bold",
                }}
              >{`Now`}</span>
              {`\n\nSource: HIJ.com\n\nAlso In: JKL.com, ABC.com, CDE.com, EFG.com`}
            </Typography>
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
          {loading ? "Reassigning..." : "Reassign Relationship"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ReassignArticleRelationshipModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  clientId: PropTypes.string.isRequired,
};
