import { useState } from "react";
import {
  Modal,
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Checkbox,
  Avatar,
  useTheme,
  Button,
  Divider,
  Grid,
} from "@mui/material";
import { motion } from "framer-motion";

// Sample emails
const emails = Array.from({ length: 123 }).map((_, i) => ({
  id: i + 1,
  name: `S`,
  email: `user${i + 1}@example.com`,
}));

const BATCH_SIZE = 50;

export function EmailBatchModal({ open, onClose }) {
  const theme = useTheme();
  const totalBatches = Math.ceil(emails.length / BATCH_SIZE);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedEmails, setSelectedEmails] = useState(
    emails.slice(0, BATCH_SIZE).map((e) => e.id)
  );

  const handleStepChange = (step) => {
    setActiveStep(step);
    const batch = getBatchEmails(step);
    setSelectedEmails(batch.map((e) => e.id));
  };

  const getBatchEmails = (batchIndex) => {
    const start = batchIndex * BATCH_SIZE;
    const end = start + BATCH_SIZE;
    return emails.slice(start, end);
  };

  const handleToggle = (id) => {
    setSelectedEmails((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        component={motion.div}
        initial={{ y: "-100vh", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "-100vh", opacity: 0 }}
        transition={{ type: "spring", stiffness: 120 }}
        sx={{
          width: "90%",
          maxWidth: 1000,
          height: "80vh",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 4,
          mx: "auto",
          mt: "5vh",
          borderRadius: 3,
          display: "flex",
          gap: 4,
        }}
      >
        {/* Stepper */}
        <Box sx={{ minWidth: 200 }}>
          <Typography
            variant="h6"
            mb={2}
            sx={{ color: theme.palette.primary.main }}
          >
            Email Batches
          </Typography>
          <Stepper activeStep={activeStep} orientation="vertical">
            {Array.from({ length: totalBatches }).map((_, index) => (
              <Step key={index}>
                <StepLabel
                  onClick={() => handleStepChange(index)}
                  sx={{ cursor: "pointer", color: theme.palette.primary.main }}
                >
                  Batch {index + 1}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Email List */}
        <Divider orientation="vertical" flexItem />

        <Box sx={{ flex: 1, overflowY: "auto" }}>
          <Typography
            variant="h6"
            mb={2}
            sx={{ color: theme.palette.primary.main }}
          >
            Selected Emails – Batch {activeStep + 1}
          </Typography>

          {/* Select/Deselect All */}
          <Box display="flex" alignItems="center" mb={2} pl={1}>
            <Checkbox
              checked={getBatchEmails(activeStep).every((e) =>
                selectedEmails.includes(e.id)
              )}
              indeterminate={
                getBatchEmails(activeStep).some((e) =>
                  selectedEmails.includes(e.id)
                ) &&
                !getBatchEmails(activeStep).every((e) =>
                  selectedEmails.includes(e.id)
                )
              }
              onChange={(e) => {
                const batch = getBatchEmails(activeStep);
                const batchIds = batch.map((e) => e.id);
                if (e.target.checked) {
                  // Add all batch emails to selection
                  setSelectedEmails((prev) => [
                    ...prev,
                    ...batchIds.filter((id) => !prev.includes(id)),
                  ]);
                } else {
                  // Remove all batch emails from selection
                  setSelectedEmails((prev) =>
                    prev.filter((id) => !batchIds.includes(id))
                  );
                }
              }}
              sx={{ color: theme.palette.primary.main }}
            />
            <Typography variant="body2">
              {getBatchEmails(activeStep).every((e) =>
                selectedEmails.includes(e.id)
              )
                ? `Deselect All (Batch ${activeStep + 1})`
                : `Select All (Batch ${activeStep + 1})`}
            </Typography>
          </Box>

          {/* Email Grid */}
          <Grid container spacing={2}>
            {getBatchEmails(activeStep).map((email) => (
              <Grid
                item
                xs={12}
                sm={12}
                md={6}
                key={email.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  border: "1px solid #eee",
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  bgcolor: selectedEmails.includes(email.id)
                    ? theme.palette.action.selected
                    : "background.paper",
                  transition: "0.2s",
                }}
              >
                <Checkbox
                  edge="start"
                  checked={selectedEmails.includes(email.id)}
                  onChange={() => handleToggle(email.id)}
                  sx={{ color: theme.palette.primary.main }}
                />
                <Avatar
                  sx={{ bgcolor: theme.palette.primary.main }}
                  sizes="small"
                >
                  {email.name}
                </Avatar>
                <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                  {email.email}
                </Typography>
              </Grid>
            ))}
          </Grid>

          <Box mt={2} display="flex" justifyContent="flex-end" gap={2}>
            <Button variant="outlined" color="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="contained" color="primary">
              Send to {selectedEmails.length} Emails
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
