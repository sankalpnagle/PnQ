import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Autocomplete,
  Box,
  Typography,
  Stack,
  Divider,
  CircularProgress,
  Alert,
  Paper,
  IconButton,
} from "@mui/material";
import { Close, Upload, Send } from "@mui/icons-material";
import {
  fetchAgentConfig,
  createWorkflow,
  uploadWorkflowFile,
} from "../../api/workflows/workflows";
import { snack } from "../../@core/providers/SnackProvider";
import WorkflowOutputPreview from "./WorkflowOutputPreview";

const NewWorkDialog = ({ open, onClose, onSuccess, agents }) => {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agentConfig, setAgentConfig] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [workflowResult, setWorkflowResult] = useState(null);
  const [errors, setErrors] = useState({});

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (!open) {
      setSelectedAgent(null);
      setAgentConfig(null);
      setTextInput("");
      setFiles([]);
      setWorkflowResult(null);
      setErrors({});
    }
  }, [open]);

  // Fetch agent config when agent is selected
  useEffect(() => {
    if (selectedAgent && open) {
      loadAgentConfig(selectedAgent.agentId);
    }
  }, [selectedAgent, open]);

  const loadAgentConfig = async (agentId) => {
    try {
      setLoadingConfig(true);
      setAgentConfig(null);
      const response = await fetchAgentConfig(agentId);
      if (response?.apiStatus?.statusCode === 1) {
        setAgentConfig(response?.responseData?.data || response?.responseData);
      } else {
        snack.error("Failed to load agent configuration");
      }
    } catch (error) {
      console.error("Error loading agent config:", error);
      snack.error("Failed to load agent configuration");
    } finally {
      setLoadingConfig(false);
    }
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    // Validate file size and type
    const maxSize = agentConfig?.maxFileSizeBytes || 10 * 1024 * 1024; // Default 10MB
    const allowedTypes = agentConfig?.allowedFileTypes || [];

    const validFiles = [];
    const newErrors = { ...errors };

    selectedFiles.forEach((file) => {
      // Check file size
      if (file.size > maxSize) {
        newErrors.files = `File ${file.name} exceeds maximum size of ${(
          maxSize /
          1024 /
          1024
        ).toFixed(2)}MB`;
        return;
      }

      // Check file type if specified
      if (allowedTypes.length > 0) {
        const fileExtension = file.name.split(".").pop().toLowerCase();
        const mimeType = file.type;
        const isAllowed =
          allowedTypes.includes(fileExtension) ||
          allowedTypes.includes(mimeType) ||
          allowedTypes.some((type) => mimeType.includes(type));

        if (!isAllowed) {
          newErrors.files = `File type not allowed. Allowed types: ${allowedTypes.join(
            ", "
          )}`;
          return;
        }
      }

      validFiles.push(file);
    });

    setErrors(newErrors);
    setFiles((prev) => [...prev, ...validFiles]);
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validateInputs = () => {
    const newErrors = {};

    // Check if at least one input is provided
    const hasText = textInput.trim().length > 0;
    const hasFiles = files.length > 0;

    if (!hasText && !hasFiles) {
      newErrors.general = "Please provide either text input or upload files";
      setErrors(newErrors);
      return false;
    }

    // Validate text length if provided
    if (hasText) {
      const maxLength = agentConfig?.maxTextLength || 5000;
      if (textInput.length > maxLength) {
        newErrors.text = `Text exceeds maximum length of ${maxLength} characters`;
        setErrors(newErrors);
        return false;
      }
    }

    // Validate required inputs based on agent config
    if (agentConfig?.requiredInputs) {
      if (agentConfig.requiredInputs.includes("text") && !hasText) {
        newErrors.text = "Text input is required for this agent";
        setErrors(newErrors);
        return false;
      }
      if (agentConfig.requiredInputs.includes("files") && !hasFiles) {
        newErrors.files = "File upload is required for this agent";
        setErrors(newErrors);
        return false;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateInputs()) {
      return;
    }

    try {
      setSubmitting(true);
      setWorkflowResult(null);

      // Upload files first
      const uploadedFiles = [];
      if (files.length > 0) {
        setUploading(true);
        for (const file of files) {
          const formData = new FormData();
          formData.append("file", file);

          const uploadResponse = await uploadWorkflowFile(formData);
          if (uploadResponse?.apiStatus?.statusCode === 1) {
            const fileData =
              uploadResponse?.responseData?.data ||
              uploadResponse?.responseData;
            uploadedFiles.push({
              fileId: fileData.fileId || fileData._id,
              filename: file.name,
              mime: file.type,
              sizeBytes: file.size,
            });
          } else {
            throw new Error(
              uploadResponse?.apiStatus?.message || "File upload failed"
            );
          }
        }
        setUploading(false);
      }

      // Create workflow
      const workflowData = {
        agentId: selectedAgent.agentId,
        input: {
          text: textInput.trim() || null,
          files: uploadedFiles,
          metadata: {},
        },
      };

      const response = await createWorkflow(workflowData);
      if (response?.apiStatus?.statusCode === 1) {
        const result = response?.responseData?.data || response?.responseData;
        setWorkflowResult(result);
        snack.success("Workflow created successfully");
        // Auto-close after 2 seconds if workflow completed immediately
        if (result.status === "completed") {
          setTimeout(() => {
            onSuccess();
          }, 2000);
        }
      } else {
        throw new Error(
          response?.apiStatus?.message || "Failed to create workflow"
        );
      }
    } catch (error) {
      console.error("Error creating workflow:", error);
      snack.error(error.message || "Failed to create workflow");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const supportsText = agentConfig?.supportsTextInput !== false;
  const supportsFiles = agentConfig?.supportsFileInput !== false;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6">New Work</Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3} direction="row" sx={{ height: "70vh" }}>
          {/* Left Panel - Input Form */}
          <Box
            sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}
          >
            {/* Agent Selection */}
            <Autocomplete
              options={agents}
              getOptionLabel={(option) => option.name || option.agentId || ""}
              value={selectedAgent}
              onChange={(_, value) => setSelectedAgent(value)}
              renderInput={(params) => (
                <TextField {...params} label="Select Agent" required />
              )}
              disabled={submitting}
            />

            {loadingConfig && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            )}

            {agentConfig && (
              <>
                {agentConfig.description && (
                  <Alert severity="info">{agentConfig.description}</Alert>
                )}

                {/* Text Input */}
                {supportsText && (
                  <TextField
                    label="Text Input"
                    multiline
                    rows={6}
                    value={textInput}
                    onChange={(e) => {
                      setTextInput(e.target.value);
                      if (errors.text) setErrors({ ...errors, text: "" });
                    }}
                    error={!!errors.text}
                    helperText={
                      errors.text ||
                      (agentConfig.maxTextLength
                        ? `${textInput.length} / ${agentConfig.maxTextLength} characters`
                        : "")
                    }
                    disabled={submitting || uploading}
                    required={agentConfig.requiredInputs?.includes("text")}
                  />
                )}

                {/* File Upload */}
                {supportsFiles && (
                  <Box>
                    <input
                      accept={agentConfig.allowedFileTypes?.join(",") || "*/*"}
                      style={{ display: "none" }}
                      id="file-upload"
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      disabled={submitting || uploading}
                    />
                    <label htmlFor="file-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<Upload />}
                        disabled={submitting || uploading}
                        fullWidth
                      >
                        Upload Files
                      </Button>
                    </label>
                    {errors.files && (
                      <Typography
                        variant="caption"
                        color="error"
                        sx={{ mt: 0.5, display: "block" }}
                      >
                        {errors.files}
                      </Typography>
                    )}
                    {files.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        {files.map((file, index) => (
                          <Paper
                            key={index}
                            sx={{
                              p: 1,
                              mt: 1,
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <Typography variant="body2">{file.name}</Typography>
                            <Button
                              size="small"
                              onClick={() => handleRemoveFile(index)}
                              disabled={submitting || uploading}
                            >
                              Remove
                            </Button>
                          </Paper>
                        ))}
                      </Box>
                    )}
                  </Box>
                )}

                {errors.general && (
                  <Alert severity="error">{errors.general}</Alert>
                )}
              </>
            )}
          </Box>

          <Divider orientation="vertical" flexItem />

          {/* Right Panel - Preview */}
          <Box sx={{ flex: 1, overflow: "auto" }}>
            <Typography variant="subtitle1" gutterBottom>
              Output Preview
            </Typography>
            {workflowResult ? (
              <WorkflowOutputPreview workflow={workflowResult} />
            ) : (
              <Paper
                sx={{
                  p: 3,
                  textAlign: "center",
                  color: "text.secondary",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography variant="body2">
                  Workflow output will appear here after submission
                </Typography>
              </Paper>
            )}
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!selectedAgent || !agentConfig || submitting || uploading}
          startIcon={submitting ? <CircularProgress size={16} /> : <Send />}
        >
          {submitting
            ? uploading
              ? "Uploading..."
              : "Submitting..."
            : "Submit"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewWorkDialog;
