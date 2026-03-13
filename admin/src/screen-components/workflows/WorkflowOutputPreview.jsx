import React from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
  Chip,
  Button,
  CircularProgress,
} from "@mui/material";
import { Download, CheckCircle, Error, HourglassEmpty } from "@mui/icons-material";
import { BACKGROUND_COLORS } from "../../constants/colors";

const WorkflowOutputPreview = ({ workflow }) => {
  const status = workflow.status || "unknown";

  const getStatusIcon = () => {
    switch (status.toLowerCase()) {
      case "completed":
        return <CheckCircle color="success" />;
      case "failed":
        return <Error color="error" />;
      case "running":
        return <HourglassEmpty color="warning" />;
      default:
        return null;
    }
  };

  const renderOutput = () => {
    if (!workflow.output) {
      return (
        <Typography variant="body2" color="text.secondary">
          No output available
        </Typography>
      );
    }

    const { text, html, files } = workflow.output;

    return (
      <Stack spacing={2}>
        {text && (
          <Paper sx={{ p: 2, bgcolor: "grey.50", maxHeight: 300, overflow: "auto" }}>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {text}
            </Typography>
          </Paper>
        )}

        {html && (
          <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
            <Box
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                p: 2,
                bgcolor: BACKGROUND_COLORS.white,
                maxHeight: 400,
                overflow: "auto",
              }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </Paper>
        )}

        {files && files.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Files Generated:
            </Typography>
            <Stack spacing={1}>
              {files.map((file, index) => (
                <Paper
                  key={index}
                  sx={{
                    p: 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography variant="body2">{file.filename}</Typography>
                  {file.sizeBytes && (
                    <Chip
                      label={`${(file.sizeBytes / 1024).toFixed(2)} KB`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Paper>
              ))}
            </Stack>
          </Box>
        )}
      </Stack>
    );
  };

  if (status === "running") {
    return (
      <Box sx={{ textAlign: "center", py: 4 }}>
        <CircularProgress sx={{ mb: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Workflow is processing...
        </Typography>
      </Box>
    );
  }

  if (status === "failed") {
    return (
      <Paper sx={{ p: 2, bgcolor: "error.light", color: "error.contrastText" }}>
        <Typography variant="subtitle2" gutterBottom>
          Error
        </Typography>
        <Typography variant="body2">
          {workflow.error?.message || "Workflow execution failed"}
        </Typography>
        {workflow.error?.code && (
          <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
            Code: {workflow.error.code}
          </Typography>
        )}
      </Paper>
    );
  }

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        {getStatusIcon()}
        <Typography variant="subtitle1">Status: {status}</Typography>
      </Box>
      {renderOutput()}
    </Box>
  );
};

export default WorkflowOutputPreview;



