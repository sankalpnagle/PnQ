import PropTypes from "prop-types";
import {
  Paper,
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Button,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import useDropdowns from "../../hooks/useDropdowns";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import { useState, useEffect } from "react";
import {
  istToUtcISO,
  getDailyDateRange,
  getMonthlyDateRange,
  getPreviousMonthDateRange,
} from "./helpers";

const SearchFilters = ({
  formFields,
  setFormFields,
  selectedUser,
  setSelectedUser,
  refetch,
  loading,
}) => {
  const { usersArray } = useDropdowns();

  const [isDayChecked, setIsDayChecked] = useState(false);

  // Initialize periodType when qcType changes to qc2
  useEffect(() => {
    if (formFields.qcType === "qc2" && !formFields.periodType) {
      setFormFields((prev) => ({
        ...prev,
        periodType: "Daily",
      }));
    }
  }, [formFields.qcType, formFields.periodType, setFormFields]);

  // Update dates when periodType changes (only for qc2)
  useEffect(() => {
    if (formFields.qcType === "qc2" && formFields.periodType) {
      if (formFields.periodType === "Daily") {
        const { endDate } = getDailyDateRange();
        const today = new Date();
        const endDateObj = new Date(endDate);
        const cappedEndDate =
          endDateObj > today ? today.toISOString() : endDate;
        const startDateObj = new Date(cappedEndDate);
        startDateObj.setDate(startDateObj.getDate() - 30);

        setFormFields((prev) => ({
          ...prev,
          startDate: startDateObj.toISOString(),
          endDate: cappedEndDate,
        }));
      } else if (formFields.periodType === "Monthly") {
        const { endDate } = getMonthlyDateRange();
        const today = new Date();
        const endDateObj = new Date(endDate);
        const cappedEndDate =
          endDateObj > today ? today.toISOString() : endDate;
        const startDateObj = new Date(cappedEndDate);
        startDateObj.setDate(startDateObj.getDate() - 30);

        setFormFields((prev) => ({
          ...prev,
          startDate: startDateObj.toISOString(),
          endDate: cappedEndDate,
        }));
      }
    }
  }, [formFields.periodType, formFields.qcType, setFormFields]);

  const onCheck = (e) => {
    const checked = e.target.checked;
    setIsDayChecked(checked);
    if (checked) {
      // Set to current day (single day)
      const { startDate, endDate } = getDailyDateRange();
      const today = new Date();
      const endDateObj = new Date(endDate);
      const cappedEndDate = endDateObj > today ? today.toISOString() : endDate;

      // For single day selection, start and end date should be the same day
      // If endDate is capped, adjust startDate to match the same day
      const endDateForStart = new Date(cappedEndDate);
      const year = endDateForStart.getUTCFullYear();
      const month = endDateForStart.getUTCMonth();
      const day = endDateForStart.getUTCDate();

      // Start of day: IST 00:00:00
      const startOfDay = new Date(Date.UTC(year, month, day));
      startOfDay.setUTCHours(0 - 5, 0 - 30, 0, 0);

      setFormFields((pre) => ({
        ...pre,
        startDate: startOfDay.toISOString(),
        endDate: cappedEndDate,
      }));
    } else {
      const today = new Date();
      const defaultEndDate = istToUtcISO(10, 30);
      const endDateObj = new Date(defaultEndDate);
      const cappedEndDate =
        endDateObj > today ? today.toISOString() : defaultEndDate;
      const startDateObj = new Date(cappedEndDate);
      startDateObj.setDate(startDateObj.getDate() - 30);

      setFormFields((pre) => ({
        ...pre,
        startDate: startDateObj.toISOString(),
        endDate: cappedEndDate,
      }));
    }
  };

  const handlePeriodTypeChange = (e) => {
    const periodType = e.target.value;
    setFormFields((prev) => ({ ...prev, periodType }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    refetch();
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        display="flex"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
      >
        <BaseDatePicker
          required
          value={formFields.startDate}
          onChange={(value) =>
            setFormFields((prev) => ({ ...prev, startDate: value }))
          }
          label="Start Date"
        />

        <BaseDatePicker
          required
          value={formFields.endDate}
          onChange={(value) => {
            if (!value) {
              setFormFields((prev) => ({ ...prev, endDate: value }));
              return;
            }

            // Cap end date to today (no future dates)
            const today = new Date();
            const selectedDate = new Date(value);
            const cappedEndDate =
              selectedDate > today ? today.toISOString() : value;

            // Only update endDate, don't automatically change startDate
            setFormFields((prev) => ({
              ...prev,
              endDate: cappedEndDate,
            }));
          }}
          label="End Date"
          maxDate={new Date()}
        />

        <FormControlLabel
          control={<Checkbox />}
          label="Select Day"
          value={isDayChecked}
          onChange={onCheck}
        />
        <FormControl size="small" sx={{ minWidth: 120 }} required>
          <InputLabel id="qc-label">Media</InputLabel>
          <Select
            labelId="qc-label"
            id="qc-select"
            value={formFields.reportType}
            label="QC"
            onChange={(e) =>
              setFormFields((prev) => ({ ...prev, reportType: e.target.value }))
            }
          >
            <MenuItem value="both">Both</MenuItem>
            <MenuItem value="online">Online</MenuItem>
            <MenuItem value="print">Print</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }} required>
          <InputLabel id="qc-label">QC</InputLabel>
          <Select
            labelId="qc-label"
            id="qc-select"
            value={formFields.qcType}
            label="QC"
            onChange={(e) =>
              setFormFields((prev) => ({ ...prev, qcType: e.target.value }))
            }
          >
            <MenuItem value="qc1">QC1</MenuItem>
            <MenuItem value="qc2">QC2</MenuItem>
            <MenuItem value="qcp">QC Partial</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }} required>
          <InputLabel id="qc-label">Copy</InputLabel>
          <Select
            labelId="qc-label"
            id="qc-select"
            value={formFields.showCopy}
            label="Copy"
            onChange={(e) =>
              setFormFields((prev) => ({ ...prev, showCopy: e.target.value }))
            }
          >
            <MenuItem value="YES">Yes</MenuItem>
            <MenuItem value="NO">No</MenuItem>
          </Select>
        </FormControl>
        {formFields.qcType === "qc2" && (
          <FormControl size="small" sx={{ minWidth: 120 }} required>
            <InputLabel id="period-label">Period</InputLabel>
            <Select
              labelId="period-label"
              id="period-select"
              value={formFields.periodType || "Daily"}
              label="Period"
              onChange={handlePeriodTypeChange}
            >
              <MenuItem value="Daily">Daily</MenuItem>
              <MenuItem value="Monthly">Monthly</MenuItem>
            </Select>
          </FormControl>
        )}
        <Box>
          <CustomMultiSelect
            keyId="userName"
            keyName="userName"
            options={usersArray}
            title="Users"
            selectedItems={selectedUser}
            setSelectedItems={setSelectedUser}
            dropdownToggleWidth={250}
            height={35}
          />
        </Box>
        <Button
          size="small"
          type="submit"
          variant="outlined"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} /> : <SearchIcon />}
        >
          {loading ? "Searching..." : "Search"}
        </Button>
      </Box>
    </Paper>
  );
};

SearchFilters.propTypes = {
  formFields: PropTypes.shape({
    startDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
    endDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
    qcType: PropTypes.string.isRequired,
    showCopy: PropTypes.string.isRequired,
    reportType: PropTypes.string.isRequired,
    periodType: PropTypes.string,
  }).isRequired,
  setFormFields: PropTypes.func.isRequired,
  selectedUser: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedUser: PropTypes.func.isRequired,
  refetch: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
};
export default SearchFilters;
