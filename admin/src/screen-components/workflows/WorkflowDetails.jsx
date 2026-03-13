import React from "react";
import {
  Box,
  Typography,
  Divider,
  Stack,
  Chip,
  Button,
  Paper,
} from "@mui/material";
import { Download, Description, AttachFile } from "@mui/icons-material";
import { format } from "date-fns";
import { BACKGROUND_COLORS } from "../../constants/colors";

const WorkflowDetails = ({ workflow, onDownloadFile }) => {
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
          <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
            <Typography variant="subtitle2" gutterBottom>
              Text Output:
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {text}
            </Typography>
          </Paper>
        )}

        {html && (
          <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
            <Typography variant="subtitle2" gutterBottom>
              HTML Output:
            </Typography>
            <Box
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                p: 2,
                bgcolor: BACKGROUND_COLORS.white,
              }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </Paper>
        )}

        {files && files.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Files:
            </Typography>
            <Stack spacing={1}>
              {files.map((file, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <AttachFile fontSize="small" color="action" />
                    <Typography variant="body2">{file.filename}</Typography>
                    {file.sizeBytes && (
                      <Chip
                        label={`${(file.sizeBytes / 1024).toFixed(2)} KB`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>
                  <Button
                    size="small"
                    startIcon={<Download />}
                    onClick={() => onDownloadFile(file)}
                  >
                    Download
                  </Button>
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Stack>
    );
  };

  return (
    <Box>
      {/* Metadata */}
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            Agent ID
          </Typography>
          <Typography variant="body1">{workflow.agentId || "N/A"}</Typography>
        </Box>

        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            Status
          </Typography>
          <Chip
            label={workflow.status || "Unknown"}
            color={
              workflow.status === "completed"
                ? "success"
                : workflow.status === "failed"
                ? "error"
                : "default"
            }
            size="small"
          />
        </Box>

        {workflow.traceId && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Trace ID
            </Typography>
            <Typography variant="body2" fontFamily="monospace">
              {workflow.traceId}
            </Typography>
          </Box>
        )}

        <Box>
          <Typography variant="subtitle2" color="text.secondary">
            Created At
          </Typography>
          <Typography variant="body2">
            {workflow.createdAt
              ? format(new Date(workflow.createdAt), "PPpp")
              : "N/A"}
          </Typography>
        </Box>

        {workflow.completedAt && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Completed At
            </Typography>
            <Typography variant="body2">
              {format(new Date(workflow.completedAt), "PPpp")}
            </Typography>
          </Box>
        )}

        {workflow.durationMs && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Duration
            </Typography>
            <Typography variant="body2">
              {(workflow.durationMs / 1000).toFixed(2)} seconds
            </Typography>
          </Box>
        )}
      </Stack>

      <Divider sx={{ my: 3 }} />

      {/* Input */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Input
        </Typography>
        {workflow.input?.text && (
          <Paper sx={{ p: 2, bgcolor: "grey.50", mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Text:
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {workflow.input.text}
            </Typography>
          </Paper>
        )}

        {workflow.input?.files && workflow.input.files.length > 0 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Files:
            </Typography>
            <Stack spacing={1}>
              {workflow.input.files.map((file, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    p: 1,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 1,
                  }}
                >
                  <AttachFile fontSize="small" color="action" />
                  <Typography variant="body2">{file.filename}</Typography>
                  {file.sizeBytes && (
                    <Chip
                      label={`${(file.sizeBytes / 1024).toFixed(2)} KB`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* Output */}
      <Box>
        <Typography variant="h6" gutterBottom>
          Output
        </Typography>
        {renderOutput()}
      </Box>

      {/* Error */}
      {workflow.error && (
        <>
          <Divider sx={{ my: 3 }} />
          <Box>
            <Typography variant="h6" color="error" gutterBottom>
              Error
            </Typography>
            <Paper sx={{ p: 2, bgcolor: "error.light", color: "error.contrastText" }}>
              <Typography variant="subtitle2" gutterBottom>
                {workflow.error.code || "Error"}
              </Typography>
              <Typography variant="body2">{workflow.error.message}</Typography>
              {workflow.error.details && (
                <Typography variant="caption" sx={{ mt: 1, display: "block" }}>
                  {JSON.stringify(workflow.error.details, null, 2)}
                </Typography>
              )}
            </Paper>
          </Box>
        </>
      )}
    </Box>
  );
};

export default WorkflowDetails;



