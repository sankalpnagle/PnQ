import PropTypes from "prop-types";
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Chip,
  LinearProgress,
  Alert,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import CustomSingleSelect from "../../../@core/CustomSingleSelect2";
import { TASK_STATUS_COLORS } from "../../../constants/colors";
import { useRef, useState } from "react";
import useDropdowns from "../../../hooks/useDropdowns";
import ClearIcon from "@mui/icons-material/Clear";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import RefreshIcon from "@mui/icons-material/Refresh";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import TableChartIcon from "@mui/icons-material/TableChart";
import DataObjectIcon from "@mui/icons-material/DataObject";
import toast from "react-hot-toast";

// Validation Display Component
const ValidationDisplay = ({ validation }) => {
  const isOverallValid = validation.overall_valid;
  const hasColumnErrors =
    validation.column_validation?.missing_required?.length > 0;
  const hasDataErrors = validation.data_validation?.errors?.length > 0;
  const hasWarnings = validation.data_validation?.warnings?.length > 0;
  const hasDuplicateRows =
    validation.data_validation?.data_stats?.duplicate_rows > 0;
  const hasEmptyRows = validation.data_validation?.data_stats?.empty_rows > 0;
  const hasDuplicateCombinations =
    validation.data_validation?.duplicate_combinations?.length > 0;

  return (
    <Card
      sx={{ mt: 2, borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          {isOverallValid ? (
            <CheckCircleIcon
              sx={{ fontSize: 32, color: "success.main", mr: 2 }}
            />
          ) : (
            <ErrorIcon sx={{ fontSize: 32, color: "error.main", mr: 2 }} />
          )}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: isOverallValid ? "success.main" : "error.main",
            }}
          >
            {isOverallValid
              ? "File Validation Passed"
              : "File Validation Failed"}
          </Typography>
        </Box>

        {/* Summary Stats */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: "grey.50", borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            File Summary
          </Typography>
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <TableChartIcon sx={{ mr: 1, color: "primary.main" }} />
              <Typography variant="body2">
                <strong>{validation.summary?.total_rows || 0}</strong> rows
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <DataObjectIcon sx={{ mr: 1, color: "primary.main" }} />
              <Typography variant="body2">
                <strong>{validation.summary?.total_columns || 0}</strong>{" "}
                columns
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Chip
                label={validation.summary?.upload_type_detected || "Unknown"}
                color="primary"
                size="small"
              />
            </Box>
            {hasDuplicateRows && (
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <WarningIcon sx={{ mr: 1, color: "warning.main" }} />
                <Typography variant="body2" color="warning.main">
                  <strong>
                    {validation.data_validation?.data_stats?.duplicate_rows ||
                      0}
                  </strong>{" "}
                  duplicates
                </Typography>
              </Box>
            )}
            {hasEmptyRows && (
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <WarningIcon sx={{ mr: 1, color: "warning.main" }} />
                <Typography variant="body2" color="warning.main">
                  <strong>
                    {validation.data_validation?.data_stats?.empty_rows || 0}
                  </strong>{" "}
                  empty rows
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>

        {/* Column Validation Issues */}
        {hasColumnErrors && (
          <Accordion sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <ErrorIcon sx={{ mr: 1, color: "error.main" }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Missing Required Columns (
                  {validation.column_validation.missing_required.length})
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                {validation.column_validation.missing_required.map(
                  (column, index) => (
                    <ListItem key={index} sx={{ py: 0.5 }}>
                      <ListItemIcon>
                        <WarningIcon color="warning" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {column.column}
                          </Typography>
                        }
                        secondary={column.description}
                      />
                    </ListItem>
                  ),
                )}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Data Validation Issues */}
        {hasDataErrors && (
          <Accordion sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <ErrorIcon sx={{ mr: 1, color: "error.main" }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Data Validation Errors (
                  {validation.data_validation.errors.length})
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                {validation.data_validation.errors.map((error, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <ErrorIcon color="error" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" color="error">
                          {error}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Warnings */}
        {hasWarnings && (
          <Accordion sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <WarningIcon sx={{ mr: 1, color: "warning.main" }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Warnings ({validation.data_validation.warnings.length})
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                {validation.data_validation.warnings.map((warning, index) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <WarningIcon color="warning" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" color="warning.main">
                          {warning}
                        </Typography>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Data Quality Issues */}
        {(hasDuplicateRows || hasEmptyRows || hasDuplicateCombinations) && (
          <Accordion sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <WarningIcon sx={{ mr: 1, color: "warning.main" }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Data Quality Issues
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <List dense>
                {hasDuplicateRows && (
                  <ListItem sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <WarningIcon color="warning" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Duplicate Rows
                        </Typography>
                      }
                      secondary={`Found ${validation.data_validation.data_stats.duplicate_rows} duplicate rows in your data. Consider removing duplicates for better data quality.`}
                    />
                  </ListItem>
                )}
                {hasEmptyRows && (
                  <ListItem sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <WarningIcon color="warning" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Empty Rows
                        </Typography>
                      }
                      secondary={`Found ${validation.data_validation.data_stats.empty_rows} empty rows in your data. Consider removing empty rows.`}
                    />
                  </ListItem>
                )}
                {hasDuplicateCombinations && (
                  <ListItem sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <WarningIcon color="warning" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Duplicate Combinations
                        </Typography>
                      }
                      secondary={`Found ${validation.data_validation.duplicate_combinations.length} duplicate combinations. Check for duplicate data entries.`}
                    />
                  </ListItem>
                )}
              </List>
            </AccordionDetails>
          </Accordion>
        )}

        {/* Column Mapping */}
        {validation.column_validation?.column_mapping &&
          Object.keys(validation.column_validation.column_mapping).length >
            0 && (
            <Accordion sx={{ mb: 2 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <InfoIcon sx={{ mr: 1, color: "info.main" }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Detected Columns (
                    {
                      Object.keys(validation.column_validation.column_mapping)
                        .length
                    }
                    )
                  </Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  {Object.entries(
                    validation.column_validation.column_mapping,
                  ).map(([column, description], index) => (
                    <ListItem key={index} sx={{ py: 0.5 }}>
                      <ListItemIcon>
                        <CheckCircleIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {column}
                          </Typography>
                        }
                        secondary={description}
                      />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}

        {/* Success Message */}
        {isOverallValid && (
          <Alert severity="success" sx={{ borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              ✅ Your file is ready for upload! All required columns are present
              and data validation passed.
            </Typography>
          </Alert>
        )}

        {/* Error Message */}
        {!isOverallValid && (
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              ❌ Please fix the issues above before uploading. Your file needs
              the required columns and valid data.
            </Typography>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

const UploadSection = (props) => {
  const {
    onRefreshClick = () => {},
    validateChartFile,
    uploadChartFile,
    chartStates = { uploading: false, uploadProgress: {}, uploadStatus: {} },
  } = props;

  const chartFileRef = useRef(null);
  const [chartMedia, setChartMedia] = useState("online");
  const [chartWarning, setChartWarning] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isCustomReport, setIsCustomReport] = useState(true);
  const [selectedClient, setSelectedClient] = useState("");

  // Get client data from useDropdowns hook
  const { clientsArray } = useDropdowns();

  // Chart upload handlers
  const handleChartFileChange = async (e) => {
    const file = e.target.files[0];
    if (file && validateChartFile) {
      setSelectedFile(file);
      setValidationResult(null);
      setIsValidating(true);
      try {
        const validation = await validateChartFile(file, chartMedia);
        setValidationResult(validation);

        if (validation.overall_valid) {
          setChartWarning("");
        } else {
          setChartWarning(
            "File validation failed. Please check the details below.",
          );
        }
      } catch (error) {
        setChartWarning("Validation error: " + error.message);
        setValidationResult(null);
      } finally {
        setIsValidating(false);
      }
    }
  };

  const handleChartUpload = async () => {
    if (!uploadChartFile) return;

    try {
      const file = chartFileRef.current?.files[0];
      if (!file) {
        toast.error("Please select a file");
        return;
      }

      setIsUploading(true);
      toast.loading(
        "Uploading your chart data... This may take a moment for large files.",
        {
          duration: 0, // Keep loading toast until we dismiss it
          id: "upload-toast",
        },
      );

      // Prepare upload parameters
      const uploadParams = {
        file,
        chartMedia,
        ...(isCustomReport &&
          selectedClient && {
            clientId: selectedClient,
          }),
      };

      await uploadChartFile(uploadParams);

      toast.dismiss("upload-toast");
      toast.success("Chart upload started successfully");
      handleClear();
      onRefreshClick();
    } catch (error) {
      toast.dismiss("upload-toast");
      toast.error("Upload failed: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleClear = () => {
    chartFileRef.current.value = "";
    setChartWarning("");
    setSelectedFile(null);
    setValidationResult(null);
    setIsUploading(false);
    setIsValidating(false);
    setIsCustomReport(false);
    setSelectedClient("");
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon color="success" />;
      case "failed":
        return <ErrorIcon color="error" />;
      case "processing":
        return <ScheduleIcon color="warning" />;
      default:
        return <ScheduleIcon color="info" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "success";
      case "failed":
        return "error";
      case "processing":
        return "warning";
      default:
        return "info";
    }
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", p: 2 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: "center" }}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700, mb: 1, color: "primary.main" }}
        >
          Chart Data Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Upload and manage your chart data with real-time processing
        </Typography>
      </Box>

      {/* Main Upload Card */}
      <Card
        sx={{
          mb: 3,
          borderRadius: 3,
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.mode === "dark" ? "#1a1a1a" : "#f8f9ff"} 0%, ${theme.palette.background.paper} 100%)`,
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
            <AnalyticsIcon
              sx={{ fontSize: 32, color: "primary.main", mr: 2 }}
            />
            <Typography
              variant="h5"
              sx={{ fontWeight: 600, color: "primary.main" }}
            >
              Upload Chart Data
            </Typography>
          </Box>
          {/* Custom Report Options */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isCustomReport}
                  onChange={(e) => setIsCustomReport(e.target.checked)}
                  disabled={isUploading}
                  color="primary"
                />
              }
              label="Custom Report"
              sx={{ fontWeight: 500 }}
            />

            {isCustomReport && (
              <Box>
                <CustomSingleSelect
                  title="Select Client"
                  options={clientsArray}
                  selectedItem={selectedClient}
                  setSelectedItem={setSelectedClient}
                  keyId="clientId"
                  keyName="clientName"
                  dropdownWidth={"100%"}
                  dropdownToggleWidth={"100%"}
                  height={40}
                  isRequired={true}
                />
              </Box>
            )}
          </Box>
          <Stack spacing={3}>
            {/* File Selection */}
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                Select Chart File
              </Typography>
              <TextField
                type="file"
                inputRef={chartFileRef}
                onChange={handleChartFileChange}
                label="Choose Chart File"
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  inputProps: {
                    accept: ".xlsx,.xls,.csv",
                    disabled: isUploading,
                  },
                  sx: { borderRadius: 2 },
                }}
                fullWidth
                variant="outlined"
                disabled={isUploading}
                helperText={
                  isUploading
                    ? "Please wait for upload to complete..."
                    : "Supported formats: Excel (.xlsx, .xls) and CSV files"
                }
              />
              {selectedFile && (
                <Chip
                  label={selectedFile.name}
                  color="primary"
                  variant="outlined"
                  sx={{ mt: 1 }}
                  onDelete={handleClear}
                />
              )}
            </Box>

            {/* Chart Type Selection */}
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                Chart Type
              </Typography>
              <FormControl fullWidth disabled={isUploading}>
                <InputLabel>Chart Type</InputLabel>
                <Select
                  value={chartMedia}
                  onChange={(e) => setChartMedia(e.target.value)}
                  label="Chart Type"
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="online">
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          bgcolor: "primary.main",
                          borderRadius: "50%",
                          mr: 1,
                        }}
                      />
                      Online Media Charts
                    </Box>
                  </MenuItem>
                  <MenuItem value="print">
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          bgcolor: TASK_STATUS_COLORS.completed,
                          borderRadius: "50%",
                          mr: 1,
                        }}
                      />
                      Print Media Charts
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                startIcon={<CloudUploadIcon />}
                onClick={handleChartUpload}
                disabled={
                  !!chartWarning ||
                  chartStates?.uploading ||
                  !selectedFile ||
                  (validationResult && !validationResult.overall_valid) ||
                  isUploading ||
                  isValidating ||
                  (isCustomReport && !selectedClient)
                }
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: "none",
                  boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
                  "&:hover": {
                    boxShadow: "0 6px 16px rgba(25, 118, 210, 0.4)",
                  },
                }}
              >
                {isUploading
                  ? "Uploading..."
                  : chartStates?.uploading
                    ? "Processing..."
                    : isValidating
                      ? "Validating..."
                      : "Upload Chart"}
              </Button>

              <Button
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={handleClear}
                disabled={isUploading}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                Clear
              </Button>

              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={onRefreshClick}
                disabled={isUploading}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                Refresh
              </Button>
            </Box>

            {/* Warning Message */}
            {chartWarning && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {chartWarning}
              </Alert>
            )}

            {/* Validation Results Display */}
            {validationResult && (
              <ValidationDisplay validation={validationResult} />
            )}

            {/* Upload Progress */}
            {(isUploading || chartStates?.uploading) && (
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
                  {isUploading
                    ? "Uploading your chart data..."
                    : "Processing your chart data..."}
                </Typography>
                <LinearProgress sx={{ borderRadius: 1 }} />
                {isUploading && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 1, display: "block" }}
                  >
                    Large files may take several minutes to upload. Please don't
                    close this page.
                  </Typography>
                )}
              </Box>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Upload Status Display */}
      {chartStates?.uploadStatus &&
        Object.keys(chartStates.uploadStatus).length > 0 && (
          <Card
            sx={{ borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{
                  mb: 2,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <ScheduleIcon sx={{ mr: 1, color: "primary.main" }} />
                Upload Status
              </Typography>

              <Stack spacing={2}>
                {Object.entries(chartStates.uploadStatus).map(
                  ([jobId, status]) => (
                    <Box
                      key={jobId}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: `${getStatusColor(status.status)}.light`,
                        bgcolor: `${getStatusColor(status.status)}.light`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        {getStatusIcon(status.status)}
                        <Box sx={{ ml: 2 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 600 }}
                          >
                            Job #{jobId}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {status.message || "Processing your chart data..."}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={status.status || "Processing"}
                        color={getStatusColor(status.status)}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  ),
                )}
              </Stack>
            </CardContent>
          </Card>
        )}
    </Box>
  );
};

UploadSection.propTypes = {
  onRefreshClick: PropTypes.func,
  validateChartFile: PropTypes.func,
  uploadChartFile: PropTypes.func,
  chartStates: PropTypes.object,
};

export default UploadSection;
