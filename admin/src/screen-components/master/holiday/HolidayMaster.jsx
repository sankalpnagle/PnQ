import { useEffect, useMemo, useState, useRef } from "react";
import {
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import InfoIcon from "@mui/icons-material/Info";

import RefreshIcon from "@mui/icons-material/Refresh";
import SaveIcon from "@mui/icons-material/Save";
import { useApiQuery } from "../../../hooks/useApiQuery";
import { useApiMutation } from "../../../hooks/useApiMutation";
import {
  fetchHolidays,
  createHolidays,
  updateHolidays,
} from "../../../api/holiday/holidays";
import { snack } from "../../../@core/providers/SnackProvider";
import * as XLSX from "xlsx";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 11 }, (_, idx) =>
  (currentYear - 5 + idx).toString()
);

const ExcelDropZone = ({ onFileDrop, onBrowseClick, isDragging, onDragOver, onDragLeave, onDrop }) => {
  return (
    <Paper
      sx={{
        p: 2,
        textAlign: "center",
        cursor: "pointer",
        transition: "all 0.3s ease",
        border: "2px dashed",
        borderColor: isDragging ? "primary.main" : "divider",
        bgcolor: isDragging ? "action.hover" : "background.paper",
        "&:hover": {
          borderColor: "primary.main",
          bgcolor: "action.hover",
        },
      }}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={onBrowseClick}
    >
      <Stack spacing={1} alignItems="center">
        <UploadFileIcon sx={{ fontSize: 48, color: isDragging ? "primary.main" : "text.secondary" }} />
        <Typography variant="h6" fontWeight={500}>
          {isDragging ? "Drop the file here" : "Drag & Drop Excel file here"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          or click to browse from your computer
        </Typography>
        <Typography variant="caption" sx={{ mt: 1, display: 'block', color: 'primary.main', fontWeight: 'bold' }}>
          Format: Date (YYYY-MM-DD) | Holiday Name
        </Typography>
      </Stack>
    </Paper>
  );
};

const HolidayMaster = () => {
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  const [holidayRows, setHolidayRows] = useState([]);
  const [initialData, setInitialData] = useState([]);
  const [updatingRowId, setUpdatingRowId] = useState(null);
  const fileInputRef = useRef(null);

  const {
    data: holidayDoc,
    isLoading,
    isFetching,
    refetch,
  } = useApiQuery({
    key: "holiday-master",
    apiFn: fetchHolidays,
    params: { year: selectedYear },
    enabled: Boolean(selectedYear),
    options: { keepPreviousData: true },
  });

  useEffect(() => {
    if (holidayDoc?.holidays?.length) {
      const mappedData = holidayDoc.holidays.map((item) => ({
        id: item.id || item._id, // Capture ID if available
        date: item.date,
        holidayName: item.holidayName,
        _isExisting: true, // Flag to track rows from DB
      }));
      // Sort by date
      mappedData.sort((a, b) => new Date(a.date) - new Date(b.date));

      setHolidayRows(mappedData);
      setInitialData(mappedData);
    } else {
      setHolidayRows([]);
      setInitialData([]);
    }
  }, [holidayDoc]);

  const handleYearChange = (event) => {
    setSelectedYear(event.target.value);
  };

  const handleAddRow = () => {
    const today = new Date().toISOString().split('T')[0];
    setHolidayRows((prev) => [
      {
        date: today,
        holidayName: "",
        // No _isExisting flag for new rows
      },
      ...prev,
    ]);
  };

  const handleRowChange = (index, field, value) => {
    setHolidayRows((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? {
            ...row,
            [field]: value,
          }
          : row
      )
    );
  };

  const handleDeleteRow = async (index) => {
    const row = holidayRows[index];

    // If it's a new row (not saved yet), just remove it from the list
    if (!row._isExisting) {
      setHolidayRows((prev) => prev.filter((_, idx) => idx !== index));
      return;
    }

    if (!window.confirm(`Are you sure you want to delete the holiday on ${row.date}?`)) {
      return;
    }

    const parentId = holidayDoc?.id || holidayDoc?._id;
    if (!parentId) {
      snack.error("Parent ID missing");
      return;
    }

    try {
      setUpdatingRowId(row.id); // Show loading state if needed, though we might just remove it
      await updateHolidays({
        id: parentId,
        updateType: "D",
        targetDate: row.date,
      });

      snack.success("Holiday deleted successfully");

      // Remove from local state
      setHolidayRows((prev) => prev.filter((_, idx) => idx !== index));
      setInitialData((prev) => prev.filter((r) => r.date !== row.date));

    } catch (error) {
      console.error(error);
      snack.error("Failed to delete holiday");
    } finally {
      setUpdatingRowId(null);
    }
  };

  const handleExcelUpload = () => {
    fileInputRef.current?.click();
  };

  const processFile = (file) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target.result;
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const newRows = [];
        jsonData.forEach((row, index) => {
          // Skip empty rows
          if (!row || row.length === 0) return;

          // Check for header row (simple heuristic)
          const firstCell = String(row[0] || "").toLowerCase();
          if (
            index === 0 &&
            (firstCell.includes("date") ||
              String(row[1] || "").toLowerCase().includes("holiday"))
          ) {
            return;
          }

          let date = row[0];
          const holidayName = row[1];

          if (date && holidayName) {
            // Handle Excel serial date if necessary
            if (typeof date === "number") {
              const dateObj = XLSX.SSF.parse_date_code(date);
              const y = dateObj.y;
              const m = String(dateObj.m).padStart(2, "0");
              const d = String(dateObj.d).padStart(2, "0");
              date = `${y}-${m}-${d}`;
            } else {
              date = String(date).trim();
            }

            newRows.push({
              date: date,
              holidayName: String(holidayName).trim(),
            });
          }
        });

        if (newRows.length > 0) {
          setHolidayRows((prev) => [...newRows, ...prev]);
          snack.success(`Loaded ${newRows.length} holidays from Excel`);
        } else {
          snack.warning("No valid holidays found in Excel file");
        }
      } catch (error) {
        console.error("Excel parse error:", error);
        snack.error("Failed to parse Excel file");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    processFile(file);
    e.target.value = null;
  };

  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const fileName = file.name.toLowerCase();
      if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
        processFile(file);
      } else {
        snack.error("Please drop a valid Excel file (.xlsx or .xls)");
      }
    }
  };

  const handleUpdateRow = async (index) => {
    const row = holidayRows[index];
    if (!row.date?.trim() || !row.holidayName?.trim()) {
      snack.error("Invalid data");
      return;
    }

    const parentId = holidayDoc?.id || holidayDoc?._id;
    if (!parentId) {
      snack.error("Parent ID missing");
      return;
    }

    const original = initialData.find((r) => String(r.id) === String(row.id));
    if (!original) {
      snack.error("Original data missing or mismatch");
      return;
    }

    try {
      setUpdatingRowId(row.id);
      await updateHolidays({
        id: parentId,
        updateType: "U",
        targetDate: row.date,
        holidayName: row.holidayName,
        date: row.date,
      });

      snack.success("Holiday updated successfully");

      // Update initialData locally to reflect the change
      setInitialData((prev) =>
        prev.map((r) =>
          String(r.id) === String(row.id)
            ? { ...r, date: row.date, holidayName: row.holidayName }
            : r
        )
      );
    } catch (error) {
      console.error(error);
      snack.error("Failed to update holiday");
    } finally {
      setUpdatingRowId(null);
    }
  };

  const saveCalendarData = async ({ year, rows, originalRows, parentId, actionType }) => {
    console.log("Saving Calendar Data...", { year, rowsCount: rows.length, parentId, actionType });

    // 1. If no original data, assume Create Mode (New Year) - Only allowed for 'insert' action
    if (originalRows.length === 0) {
      return createHolidays({ year, holidays: rows });
    }

    // 2. Existing Year Logic - Only handle inserts of new rows here
    const promises = [];

    // Handle Inserts (New Rows)
    const newItems = rows.filter((r) => !r._isExisting);
    console.log("New Items to Insert:", newItems);

    if (newItems.length > 0) {
      promises.push(
        updateHolidays({
          id: parentId || "",
          updateType: "I",
          holidays: newItems.map((i) => ({
            date: i.date,
            holidayName: i.holidayName,
          })),
        })
      );
    } else {
      snack.info("No new holidays to save.");
    }

    console.log("Promises to execute:", promises.length);
    return Promise.all(promises);
  };

  const saveMutation = useApiMutation(saveCalendarData, {
    onSuccess: () => {
      snack.success("New holidays saved");
      refetch();
    },
    onError: (err) => {
      snack.error("Failed to save");
      console.error(err);
    }
  });

  const validateRows = () => {
    const invalidRow = holidayRows.find(
      (row) => !row.date?.trim() || !row.holidayName?.trim()
    );
    if (invalidRow) {
      snack.error("Each holiday needs a valid date and name");
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validateRows()) return;

    saveMutation.mutate({
      year: selectedYear,
      rows: holidayRows,
      originalRows: initialData,
      parentId: holidayDoc?.id || holidayDoc?._id,
      actionType: 'insert',
    });
  };

  const canSave = holidayRows.length > 0 && !saveMutation.isPending;

  return (
    <Stack spacing={3} sx={{ mt: 1 }}>
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h5" fontWeight={600}>
                Holiday Master
              </Typography>
              <Tooltip title={
                <Box sx={{ p: 1 }}>
                  <Typography variant="subtitle2" fontWeight="bold">Excel Format:</Typography>
                  <Typography variant="body2">Column A: Date (YYYY-MM-DD)</Typography>
                  <Typography variant="body2">Column B: Holiday Name</Typography>
                </Box>
              }>
                <InfoIcon color="action" fontSize="small" sx={{ cursor: 'help' }} />
              </Tooltip>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Manage national holidays for each year. Add/remove entries manually
              or upload from Excel.
            </Typography>
          </Box>
          <Stack direction="row" spacing={2}>
            <TextField
              select
              SelectProps={{ native: true }}
              label="Year"
              size="small"
              value={selectedYear}
              onChange={handleYearChange}
            >
              {years.map((yearOption) => (
                <option key={yearOption} value={yearOption}>
                  {yearOption}
                </option>
              ))}
            </TextField>
            <Tooltip title="Reload holidays">
              <span>
                <IconButton
                  onClick={() => refetch()}
                  disabled={isFetching}
                  color="primary"
                >
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        </Stack>
      </Paper>

      <ExcelDropZone
        isDragging={isDragging}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onBrowseClick={handleExcelUpload}
        onFileDrop={processFile}
      />

      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Typography variant="h6" fontWeight={600}>
            Holiday List
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              accept=".xlsx, .xls"
              onChange={handleFileChange}
            />
            <Button
              startIcon={<AddIcon />}
              variant="outlined"
              onClick={handleAddRow}
            >
              Add Holiday
            </Button>
            <Button
              variant="contained"
              disabled={!canSave}
              onClick={handleSave}
            >
              {saveMutation.isPending ? "Saving..." : "Save New"}
            </Button>
          </Stack>
        </Stack>

        <TableContainer sx={{ mt: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell width={160}>Date</TableCell>
                <TableCell>Holiday Name</TableCell>
                <TableCell width={120} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    Loading holidays...
                  </TableCell>
                </TableRow>
              ) : holidayRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center">
                    No holidays found for {selectedYear}. Use "Add Holiday" to
                    create one.
                  </TableCell>
                </TableRow>
              ) : (
                holidayRows.map((row, index) => (
                  <TableRow key={`${row.date}-${index}`}>
                    <TableCell>
                      <TextField
                        type="date"
                        value={row.date}
                        size="small"
                        onChange={(event) =>
                          handleRowChange(index, "date", event.target.value)
                        }
                        fullWidth
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        value={row.holidayName}
                        size="small"
                        fullWidth
                        onChange={(event) =>
                          handleRowChange(index, "holidayName", event.target.value)
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" justifyContent="flex-end" spacing={1}>
                        {row._isExisting && (
                          <Tooltip title="Update this holiday">
                            <IconButton
                              color="primary"
                              onClick={() => handleUpdateRow(index)}
                              disabled={updatingRowId === row.id}
                            >
                              {updatingRowId === row.id ? (
                                <CircularProgress size={24} />
                              ) : (
                                <SaveIcon />
                              )}
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Delete holiday">
                          <IconButton
                            color="error"
                            onClick={() => handleDeleteRow(index)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Stack>
  );
};

export default HolidayMaster;

