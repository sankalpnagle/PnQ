import * as React from "react";
import { Modal, Box as MuiBox } from "@mui/material";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import { useTheme } from "@mui/material/styles";

// ** third party imports
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import axiosInstance from "../../../axiosConfig";
import { Button, CircularProgress } from "@mui/material";
import { Search as SearchIcon, Clear as ClearIcon } from "@mui/icons-material";
import { format } from "date-fns";
import useColumnList from "./actions/useColumnList";

export default function AlertDialogSlide(props) {
  const theme = useTheme();
  const {
    open,
    setOpen,
    selectedColumnForDump = [],
    setSelectedColumnsForDump,
    tabValue,
    clientId,
    companyId,
    dateType,
    fromDate,
    toDate,
    qc1By,
    qc2By,
    isQc1,
    isQc2,
    qcPermission,
    setFetchDumpData,
  } = props;
  const { data = [], loading } = useColumnList(tabValue ? "print" : "online");
  const endPoint = !tabValue ? "/onlineDumpRequest" : "/printDumpRequest";
  const [dumpLoading, setDumpLoading] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  // Filter data based on search term
  const filteredData = React.useMemo(() => {
    if (!searchTerm.trim()) return data;
    return data.filter((column) =>
      column.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  // Get content column ID dynamically (Article Content column)
  const getContentColumnId = React.useMemo(() => {
    // For online mode, exclude the 6th column (index 5); for print mode, exclude content column
    if (!tabValue) {
      // Online mode: exclude the column at index 5 (6th column)
      const sixthColumn = data[5]; // 6th column is at index 5

      return sixthColumn?.id || null;
    } else {
      // Print mode: exclude column containing "content" in name
      const contentColumn = data.find((column) =>
        column.name.toLowerCase().includes("content")
      );
      return contentColumn?.id || null;
    }
  }, [data, tabValue]);

  // Auto-select all columns except content when modal opens
  React.useEffect(() => {
    if (
      open &&
      data.length > 0 &&
      !loading &&
      selectedColumnForDump.length === 0
    ) {
      // Select all columns except the content column
      const columnsToSelect = data.filter(
        (column) => column.id !== getContentColumnId
      );
      const allColumnIds = columnsToSelect.map((column) => column.id);
      setSelectedColumnsForDump(allColumnIds);
    }
  }, [
    open,
    data,
    loading,
    getContentColumnId,
    selectedColumnForDump.length,
    setSelectedColumnsForDump,
  ]);

  const handleClose = () => {
    setOpen(false);
  };
  const handleCheckboxChange = (key) => (event) => {
    if (event.target.checked) {
      setSelectedColumnsForDump([...selectedColumnForDump, key]);
    } else {
      setSelectedColumnsForDump(
        selectedColumnForDump.filter((selectedKey) => selectedKey !== key)
      );
    }
  };
  const handleSelectAll = (event, excludeContent = false) => {
    if (event.target.checked) {
      // If searching, select all filtered columns, otherwise select all columns
      let columnsToSelect = searchTerm.trim() ? filteredData : data;

      // If excludeContent is true, exclude content column
      if (excludeContent && getContentColumnId) {
        columnsToSelect = columnsToSelect.filter(
          (column) => column.id !== getContentColumnId
        );
      }

      const allColumnIds = columnsToSelect.map((column) => column.id);
      // Merge with existing selections to avoid losing selections outside current filter
      const newSelection = Array.from(
        new Set([...selectedColumnForDump, ...allColumnIds])
      );
      setSelectedColumnsForDump(newSelection);
    } else {
      // If searching, deselect only filtered columns, otherwise clear all
      if (searchTerm.trim()) {
        let filteredIds = filteredData.map((column) => column.id);

        // If excludeContent is true, also exclude content from deselection
        if (excludeContent && getContentColumnId) {
          filteredIds = filteredIds.filter((id) => id !== getContentColumnId);
        }

        setSelectedColumnsForDump(
          selectedColumnForDump.filter((id) => !filteredIds.includes(id))
        );
      } else {
        // For regular select all, clear all selections
        // For select all without content, only clear non-content selections
        if (excludeContent && getContentColumnId) {
          setSelectedColumnsForDump(
            selectedColumnForDump.filter((id) => id === getContentColumnId)
          );
        } else {
          setSelectedColumnsForDump([]);
        }
      }
    }
  };

  // yes no formatter
  function getYN(value) {
    if (value === "0") {
      return "N";
    } else if (value === 1) {
      return "Y";
    }
  }

  // date formatter
  const formatDate = (date) =>
    tabValue ? format(date, "yyyy-MM-dd") : format(date, "yyyy-MM-dd HH:mm");

  // main data function
  const handleDump = async () => {
    if (!selectedColumnForDump.length) {
      return toast.error("Please select at least one column.");
    }
    const jobCriteria = {
      clientId,
      dateType,
      fromDate: formatDate(fromDate),
      toDate: formatDate(toDate),
      screen: tabValue ? "print" : "online",
      ...(companyId?.length && { companyIds: companyId.join(",") }),
      ...(qc1By?.length && { qc1by: qc1By.join(",") }),
      ...(qc2By?.length && { qc2by: qc2By.join(",") }),
      ...(isQc1 && isQc1 !== 2 && { qc1Done: getYN(isQc1) }),
      ...(isQc2 && isQc2 !== 2 && { qc2Done: getYN(isQc2) }),
      ...(tabValue && { permission: qcPermission ? "Y" : "N" }),
    };

    try {
      const request_data = {
        jobCriteria,
        selectedFields: selectedColumnForDump,
        screen: tabValue ? "print" : "online",
      };

      setDumpLoading((prev) => !prev);
      const response = await axiosInstance.post(endPoint, request_data);
      setDumpLoading((prev) => !prev);
      if (response.data.processStatus.statusCode === 1) {
        setFetchDumpData(true);
        setOpen(false);
        toast.success(response.data.processStatus.result);
        setSelectedColumnsForDump([]);
      }
    } catch (error) {
      toast.error(error?.message || "Error while dump.");
      setDumpLoading((prev) => !prev);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-describedby="alert-dialog-slide-description"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <MuiBox
        sx={{
          width: "90%",
          maxWidth: "800px",
          maxHeight: "90vh",
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: theme.shadows[10],
          overflow: "hidden",
        }}
      >
        <MuiBox
          sx={{
            fontSize: "1.25rem",
            fontWeight: 600,
            textAlign: "center",
            py: 2,
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            borderRadius: "8px 8px 0 0",
          }}
        >
          {"Select Columns for Dump"}
        </MuiBox>
        <MuiBox
          sx={{
            px: 2,
            py: 1,
            maxHeight: "calc(90vh - 120px)",
            overflow: "auto",
          }}
        >
          {/* Search Bar */}
          <Box
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 60,
              mb: 1,
              mt: 1,
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search columns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: theme.palette.text.secondary }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <ClearIcon
                      sx={{
                        color: theme.palette.text.secondary,
                        cursor: "pointer",
                        "&:hover": { color: theme.palette.text.primary },
                      }}
                      onClick={() => setSearchTerm("")}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: theme.palette.background.paper,
                  borderRadius: 2,
                  boxShadow: theme.shadows[1],
                  "&:hover": {
                    boxShadow: theme.shadows[2],
                  },
                  "&.Mui-focused": {
                    boxShadow: theme.shadows[4],
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: theme.palette.primary.main,
                      borderWidth: 2,
                    },
                  },
                },
                "& .MuiOutlinedInput-input": {
                  fontSize: "0.9rem",
                  padding: "8px 12px",
                },
              }}
            />
          </Box>

          {/* Select All Section */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              position: "sticky",
              top: 70,
              zIndex: 50,
              border: `1px solid ${theme.palette.divider}`,
              px: 2,
              py: 1,
              borderRadius: 1,
              backgroundColor: theme.palette.background.paper,
              boxShadow: theme.shadows[2],
              mb: 1,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={(() => {
                    const nonContentColumns = data.filter(
                      (column) => column.id !== getContentColumnId
                    );
                    const selectedNonContentColumns =
                      selectedColumnForDump.filter(
                        (id) => id !== getContentColumnId
                      );
                    const isContentSelected =
                      selectedColumnForDump.includes(getContentColumnId);
                    return (
                      nonContentColumns.length ===
                        selectedNonContentColumns.length &&
                      nonContentColumns.length > 0 &&
                      !isContentSelected // Content must NOT be selected
                    );
                  })()}
                  indeterminate={(() => {
                    const nonContentColumns = data.filter(
                      (column) => column.id !== getContentColumnId
                    );
                    const selectedNonContentColumns =
                      selectedColumnForDump.filter(
                        (id) => id !== getContentColumnId
                      );
                    const isContentSelected =
                      selectedColumnForDump.includes(getContentColumnId);
                    return (
                      selectedNonContentColumns.length > 0 &&
                      selectedNonContentColumns.length <
                        nonContentColumns.length &&
                      !isContentSelected // Only indeterminate if content is not selected
                    );
                  })()}
                  onChange={(event) => handleSelectAll(event, true)}
                  sx={{
                    color: theme.palette.primary.main,
                    "&.Mui-checked": {
                      color: theme.palette.primary.main,
                    },
                  }}
                />
              }
              label={
                <Typography
                  fontWeight={500}
                  sx={{ color: theme.palette.text.primary }}
                >
                  {"Select All Without Content"}
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={
                    filteredData.length === selectedColumnForDump.length &&
                    filteredData.length > 0
                  }
                  indeterminate={
                    selectedColumnForDump.length > 0 &&
                    selectedColumnForDump.length < filteredData.length
                  }
                  onChange={(event) => handleSelectAll(event, false)}
                  sx={{
                    color: theme.palette.primary.main,
                    "&.Mui-checked": {
                      color: theme.palette.primary.main,
                    },
                  }}
                />
              }
              label={
                <Typography
                  fontWeight={500}
                  sx={{ color: theme.palette.text.primary }}
                >
                  {"Select All Columns"}
                </Typography>
              }
            />
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.text.secondary,
                ml: "auto",
              }}
            >
              {selectedColumnForDump.length} of {data.length} selected
              {searchTerm && ` (${filteredData.length} filtered)`}
            </Typography>
          </Box>
          <Box sx={{ maxHeight: "60vh", overflow: "auto" }}>
            <FormControl
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 0.5,
                width: "100%",
              }}
            >
              {loading && data.length === 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    py: 4,
                    gridColumn: "1 / -1",
                  }}
                >
                  <CircularProgress
                    size={40}
                    sx={{ color: theme.palette.primary.main }}
                  />
                </Box>
              ) : filteredData.length === 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    py: 6,
                    gridColumn: "1 / -1",
                  }}
                >
                  <SearchIcon
                    sx={{
                      fontSize: 48,
                      color: theme.palette.text.disabled,
                      mb: 2,
                    }}
                  />
                  <Typography
                    variant="body1"
                    sx={{ color: theme.palette.text.secondary }}
                  >
                    No columns found matching &quot;{searchTerm}&quot;
                  </Typography>
                </Box>
              ) : (
                filteredData.map((column) => (
                  <FormControlLabel
                    key={column.id}
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedColumnForDump.includes(column.id)}
                        onChange={handleCheckboxChange(column.id)}
                        sx={{
                          color: theme.palette.primary.light,
                          "&.Mui-checked": {
                            color: theme.palette.primary.main,
                          },
                        }}
                      />
                    }
                    label={
                      <Typography
                        fontSize={"0.875rem"}
                        sx={{
                          color: theme.palette.text.primary,
                          fontWeight: 400,
                          "&:hover": {
                            color: theme.palette.primary.main,
                          },
                        }}
                      >
                        {column.name}
                      </Typography>
                    }
                    sx={{
                      margin: 0,
                      padding: "4px 8px",
                      borderRadius: 1,
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: theme.palette.action.hover,
                        transform: "translateY(-1px)",
                        boxShadow: theme.shadows[1],
                      },
                    }}
                  />
                ))
              )}
            </FormControl>
          </Box>
        </MuiBox>
        <MuiBox
          sx={{
            px: 2,
            py: 1.5,
            gap: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.default,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={handleClose}
            sx={{
              borderRadius: 1,
              px: 2,
              py: 0.75,
              textTransform: "none",
              fontWeight: 500,
              borderColor: theme.palette.error.main,
              color: theme.palette.error.main,
              "&:hover": {
                borderColor: theme.palette.error.dark,
                backgroundColor: theme.palette.error.light + "20",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={handleDump}
            disabled={dumpLoading || selectedColumnForDump.length === 0}
            sx={{
              borderRadius: 1,
              px: 2,
              py: 0.75,
              textTransform: "none",
              fontWeight: 500,
              backgroundColor: theme.palette.primary.main,
              boxShadow: theme.shadows[2],
              "&:hover": {
                backgroundColor: theme.palette.primary.dark,
                boxShadow: theme.shadows[4],
              },
              "&:disabled": {
                backgroundColor: theme.palette.action.disabledBackground,
                color: theme.palette.action.disabled,
              },
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            {dumpLoading && (
              <CircularProgress
                size="0.875rem"
                sx={{ color: theme.palette.primary.contrastText }}
              />
            )}
            {dumpLoading ? "Processing..." : "Proceed with Dump"}
          </Button>
        </MuiBox>
      </MuiBox>
    </Modal>
  );
}

AlertDialogSlide.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  selectedColumnForDump: PropTypes.array.isRequired,
  setSelectedColumnsForDump: PropTypes.func.isRequired,
  tabValue: PropTypes.number.isRequired,
  clientId: PropTypes.string.isRequired,
  companyId: PropTypes.array.isRequired,
  dateType: PropTypes.string.isRequired,
  fromDate: PropTypes.string.isRequired,
  toDate: PropTypes.string.isRequired,
  qc1By: PropTypes.array.isRequired,
  qc2By: PropTypes.array.isRequired,
  isQc1: PropTypes.any.isRequired,
  isQc2: PropTypes.any.isRequired,
  qcPermission: PropTypes.number.isRequired,
  setFetchDumpData: PropTypes.func.isRequired,
};
