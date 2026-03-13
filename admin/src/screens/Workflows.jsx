import React, { useState, useEffect } from "react";
import { Box, Typography, Button, CircularProgress } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import WorkflowsList from "../screen-components/workflows/WorkflowsList";
import NewWorkDialog from "../screen-components/workflows/NewWorkDialog";
import { fetchWorkflows, fetchAgents } from "../api/workflows/workflows";
import { snack } from "../@core/providers/SnackProvider";

const Workflows = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newWorkOpen, setNewWorkOpen] = useState(false);
  const [agents, setAgents] = useState([]);
  const [filters, setFilters] = useState({
    agentId: "",
    startDate: "",
    endDate: "",
  });

  // Fetch workflows on mount and when filters change
  useEffect(() => {
    loadWorkflows();
  }, [filters]);

  // Fetch available agents on mount
  useEffect(() => {
    loadAgents();
  }, []);

  const loadWorkflows = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.agentId) params.agentId = filters.agentId;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await fetchWorkflows(params);
      if (response?.apiStatus?.statusCode === 1) {
        setWorkflows(response?.responseData?.data || []);
      } else {
        snack.error(response?.apiStatus?.message || "Failed to load workflows");
        setWorkflows([]);
      }
    } catch (error) {
      console.error("Error loading workflows:", error);
      snack.error("Failed to load workflows");
      setWorkflows([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAgents = async () => {
    try {
      const response = await fetchAgents();
      if (response?.apiStatus?.statusCode === 1) {
        setAgents(response?.responseData?.data || []);
      }
    } catch (error) {
      console.error("Error loading agents:", error);
    }
  };

  const handleNewWorkSuccess = () => {
    setNewWorkOpen(false);
    loadWorkflows(); // Refresh the list
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1440, mx: "auto" }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          Workflows
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setNewWorkOpen(true)}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            px: 3,
            py: 1,
          }}
        >
          New Work
        </Button>
      </Box>

      {/* Workflows List */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <WorkflowsList
          workflows={workflows}
          agents={agents}
          filters={filters}
          onFiltersChange={setFilters}
          onRefresh={loadWorkflows}
        />
      )}

      {/* New Work Dialog */}
      <NewWorkDialog
        open={newWorkOpen}
        onClose={() => setNewWorkOpen(false)}
        onSuccess={handleNewWorkSuccess}
        agents={agents}
      />
    </Box>
  );
};

export default Workflows;

