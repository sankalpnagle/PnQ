import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import { snack } from "../../@core/providers/SnackProvider";
import BaseTable from "../../@core/MUI-Core/BaseTable";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import {
  getBacktrackStatus,
  updateBacktrackStatus,
} from "../../api/keywordBoolean/backtracking";

const BackTrackModal = ({ open, onClose, selectedCompanies = [] }) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [backTrackStatus, setBackTrackStatus] = useState("all"); // all, active, inactive

  // Fetch backtracking data based on selected companies and date range
  const {
    data: backtrackData = [],
    isLoading: loadingBacktrack,
    refetch: refetchBacktrack,
  } = useApiQuery({
    key: [
      "backtrackData",
      selectedCompanies
        .map((c) => c.companyId)
        .sort()
        .join(","),
      startDate,
      endDate,
    ],
    apiFn: getBacktrackStatus,
    params: {
      companyIds: selectedCompanies.map((c) => c.companyId),
      startDate,
      endDate,
    },
    enabled: open && selectedCompanies.length > 0 && !!startDate && !!endDate,
  });

  // Update backtracking status mutation
  const { mutate: updateBacktrackStatusMutation, isLoading: updatingStatus } =
    useApiMutation({
      mutationFn: updateBacktrackStatus,
      onSuccess: (response) => {
        snack.success(
          response.processStatus.message ||
            "Backtracking status updated successfully"
        );
        refetchBacktrack();
      },
      onError: () => {
        snack.error("Failed to update backtracking status");
      },
    });

  // Filter data based on status
  const filteredData = backtrackData.filter((item) => {
    if (backTrackStatus === "all") return true;
    if (backTrackStatus === "active") return item.isBacktracking;
    if (backTrackStatus === "inactive") return !item.isBacktracking;
    return true;
  });

  // Handle status toggle
  const handleStatusToggle = (companyId, currentStatus) => {
    updateBacktrackStatusMutation({
      companyId,
      isBacktracking: !currentStatus,
      startDate,
      endDate,
    });
  };

  // Handle search/filter
  const handleSearch = () => {
    if (!startDate || !endDate) {
      snack.error("Please select both start and end dates");
      return;
    }
    if (selectedCompanies.length === 0) {
      snack.error("Please select companies first");
      return;
    }
    refetchBacktrack();
  };

  // Reset form when modal opens/closes
  useEffect(() => {
    if (!open) {
      setStartDate("");
      setEndDate("");
      setBackTrackStatus("all");
    }
  }, [open]);

  // Table columns
  const columns = [
    {
      id: "companyName",
      label: "Company Name",
      render: (value) => (
        <Typography variant="body2" fontWeight={600}>
          {value}
        </Typography>
      ),
    },
    {
      id: "isBacktracking",
      label: "Backtracking Status",
      render: (value, row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Switch
            checked={value}
            onChange={() => handleStatusToggle(row.companyId, value)}
            disabled={updatingStatus}
            size="small"
          />
          <Chip
            label={value ? "Active" : "Inactive"}
            size="small"
            color={value ? "success" : "default"}
            variant="outlined"
          />
        </Box>
      ),
    },
    {
      id: "lastUpdated",
      label: "Last Updated",
      render: (value) => (
        <Typography variant="body2" color="text.secondary">
          {value ? new Date(value).toLocaleDateString() : "Never"}
        </Typography>
      ),
    },
    {
      id: "trackingPeriod",
      label: "Tracking Period",
      render: (value) => (
        <Typography variant="body2" color="text.secondary">
          {value || "N/A"}
        </Typography>
      ),
    },
  ];

  return (
    <BaseSlideModal
      open={open}
      onClose={onClose}
      size="lg"
      height="90vh"
      title="Company Backtracking Management"
      showCloseIcon
      extraHeaderContent={
        selectedCompanies.length > 0 && (
          <Chip
            label={`${selectedCompanies.length} Selected`}
            size="small"
            color="primary"
            sx={{ mr: 1 }}
          />
        )
      }
    >
      {/* Date Selection and Filters */}
      <Box sx={{ mb: 3, p: 2, bgcolor: "grey.50", borderRadius: 1, mt: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <BaseDatePicker
              label="Start Date"
              value={startDate}
              onChange={setStartDate}
              showTime={false}
              size="small"
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <BaseDatePicker
              label="End Date"
              value={endDate}
              onChange={setEndDate}
              showTime={false}
              size="small"
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status Filter</InputLabel>
              <Select
                value={backTrackStatus}
                onChange={(e) => setBackTrackStatus(e.target.value)}
                label="Status Filter"
              >
                <MenuItem value="all">All Companies</MenuItem>
                <MenuItem value="active">Active Backtracking</MenuItem>
                <MenuItem value="inactive">Inactive Backtracking</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Button
              variant="contained"
              onClick={handleSearch}
              disabled={
                !startDate || !endDate || selectedCompanies.length === 0
              }
              fullWidth
            >
              Search
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Selected Companies Display */}
      {selectedCompanies.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Selected Companies:
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {selectedCompanies.map((company) => (
              <Chip
                key={company.companyId}
                label={company.companyName}
                size="small"
                variant="outlined"
                color="primary"
              />
            ))}
          </Box>
        </Box>
      )}

      {/* Loading Indicator */}
      {(loadingBacktrack || updatingStatus) && (
        <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
          <CircularProgress size={24} />
        </Box>
      )}

      {/* Results Table */}
      {filteredData.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" gutterBottom>
            Backtracking Status ({filteredData.length} companies)
          </Typography>
          <BaseTable columns={columns} rows={filteredData} />
        </Box>
      )}

      {/* No Data Message */}
      {!loadingBacktrack &&
        filteredData.length === 0 &&
        startDate &&
        endDate && (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No backtracking data found for the selected criteria.
            </Typography>
          </Box>
        )}
    </BaseSlideModal>
  );
};

BackTrackModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  selectedCompanies: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.string.isRequired,
      companyName: PropTypes.string.isRequired,
    })
  ),
};

export default BackTrackModal;
