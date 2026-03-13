import React, { useState } from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  Stack,
} from "@mui/material";
import {
  CheckCircle,
  Error,
  HourglassEmpty,
  Visibility,
  Download,
} from "@mui/icons-material";
import { format } from "date-fns";
import { motion } from "framer-motion";
import WorkflowDetails from "./WorkflowDetails";
import { downloadWorkflowFile } from "../../api/workflows/workflows";
import { snack } from "../../@core/providers/SnackProvider";

const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return "success";
    case "failed":
      return "error";
    case "running":
      return "warning";
    default:
      return "default";
  }
};

const getStatusIcon = (status) => {
  switch (status?.toLowerCase()) {
    case "completed":
      return <CheckCircle fontSize="small" />;
    case "failed":
      return <Error fontSize="small" />;
    case "running":
      return <HourglassEmpty fontSize="small" />;
    default:
      return null;
  }
};

const formatTimestamp = (dateString) => {
  if (!dateString) return "Unknown";
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24) {
      return format(date, "Today at h:mm a");
    }
    if (diffDays === 1) {
      return format(date, "Yesterday at h:mm a");
    }
    return format(date, "MMM d, yyyy 'at' h:mm a");
  } catch (error) {
    return dateString;
  }
};

const WorkflowCard = ({ workflow, onRefresh }) => {
  const [detailsOpen, setDetailsOpen] = useState(false);

  const status = workflow.status || "unknown";
  const agentId = workflow.agentId || "Unknown Agent";
  const timestamp = workflow.createdAt || workflow.updatedAt;
  const description = getWorkflowDescription(workflow);

  const handleDownloadFile = async (file) => {
    try {
      if (!file?.fileId) {
        snack.error("File ID not found");
        return;
      }

      const response = await downloadWorkflowFile(file.fileId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.filename || "download");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      snack.success("File downloaded successfully");
    } catch (error) {
      console.error("Error downloading file:", error);
      snack.error("Failed to download file");
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          sx={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            cursor: "pointer",
            transition: "all 0.2s",
            "&:hover": {
              boxShadow: 4,
              transform: "translateY(-2px)",
            },
          }}
          onClick={() => setDetailsOpen(true)}
        >
          <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
              <Box sx={{ minWidth: 100 }}>
                <Chip
                  icon={getStatusIcon(status)}
                  label={status}
                  color={getStatusColor(status)}
                  size="small"
                  sx={{ mb: 1 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {formatTimestamp(timestamp)}
                </Typography>
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  {agentId}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {description}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6">Workflow Details</Typography>
            <Chip
              icon={getStatusIcon(status)}
              label={status}
              color={getStatusColor(status)}
              size="small"
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          <WorkflowDetails
            workflow={workflow}
            onDownloadFile={handleDownloadFile}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

const getWorkflowDescription = (workflow) => {
  if (workflow.error) {
    return workflow.error.message || "Workflow execution failed";
  }

  if (workflow.output?.text) {
    const text = workflow.output.text;
    return text.length > 100 ? text.substring(0, 100) + "..." : text;
  }

  if (workflow.output?.html) {
    return "HTML output generated";
  }

  if (workflow.output?.files?.length > 0) {
    return `Generated ${workflow.output.files.length} file(s)`;
  }

  if (workflow.input?.text) {
    const text = workflow.input.text;
    return text.length > 100 ? text.substring(0, 100) + "..." : text;
  }

  return "No description available";
};

export default WorkflowCard;

