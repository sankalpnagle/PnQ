import React from "react";
import { Box, Typography, Autocomplete, TextField } from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import WorkflowCard from "./WorkflowCard";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import { format } from "date-fns";

const WorkflowsList = ({
  workflows,
  agents,
  filters,
  onFiltersChange,
  onRefresh,
}) => {
  const handleAgentChange = (_, value) => {
    onFiltersChange((prev) => ({
      ...prev,
      agentId: value?.agentId || "",
    }));
  };

  const handleStartDateChange = (value) => {
    onFiltersChange((prev) => ({
      ...prev,
      startDate: value ? format(new Date(value), "yyyy-MM-dd") : "",
    }));
  };

  const handleEndDateChange = (value) => {
    onFiltersChange((prev) => ({
      ...prev,
      endDate: value ? format(new Date(value), "yyyy-MM-dd") : "",
    }));
  };

  const selectedAgent = agents.find((a) => a.agentId === filters.agentId) || null;

  return (
    <Box>
      {/* Filters */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mb: 3,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <FilterAltIcon sx={{ color: "text.secondary" }} />
        <Autocomplete
          sx={{ minWidth: 250 }}
          size="small"
          options={agents}
          getOptionLabel={(option) => option.name || option.agentId || ""}
          value={selectedAgent}
          onChange={handleAgentChange}
          renderInput={(params) => (
            <TextField {...params} label="Agent" placeholder="Select Agent" />
          )}
        />
        <BaseDatePicker
          size="small"
          label="Date"
          value={filters.startDate || null}
          onChange={handleStartDateChange}
          showTime={false}
          sx={{ minWidth: 200 }}
        />
        <BaseDatePicker
          size="small"
          label="End Date"
          value={filters.endDate || null}
          onChange={handleEndDateChange}
          showTime={false}
          sx={{ minWidth: 200 }}
        />
      </Box>

      {/* Workflows Grid */}
      {workflows.length === 0 ? (
        <Box
          sx={{
            textAlign: "center",
            py: 8,
            color: "text.secondary",
          }}
        >
          <Typography variant="h6">No workflows found</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Create a new workflow to get started
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
            gap: 2,
          }}
        >
          {workflows.map((workflow) => (
            <WorkflowCard
              key={workflow._id || workflow.id}
              workflow={workflow}
              onRefresh={onRefresh}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default WorkflowsList;



