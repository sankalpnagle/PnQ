import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useRef, useState, forwardRef } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  Grid,
  Typography,
  Divider,
  IconButton,
  Chip,
  Box,
  InputAdornment,
  Tooltip,
  CircularProgress,
  alpha,
  Collapse,
  Fade,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Autocomplete,
} from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import MailIcon from "@mui/icons-material/Mail";
import * as XLSX from "xlsx";
import { format, addYears } from "date-fns";
import DownloadIcon from "@mui/icons-material/Download";
import ClearIcon from "@mui/icons-material/Clear";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import { snack } from "../../@core/providers/SnackProvider";
import SingleSelectDropdown from "./SingleSelect";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import {
  addNewClient,
  getMailerFormatDDL,
  getOnlineClustersDDL,
  getPrintClustersDDL,
} from "../../api/clientmaster/clientDetails";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import useStore from "../../store/store";
import PreviewIcon from "@mui/icons-material/Preview";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import MailPreviewDialog from "./MailPreviewDialog";
import { FixedSizeList } from "react-window";

// ─── Virtualized Listbox for Autocomplete ─────────────────────────────────────
const LISTBOX_ITEM_SIZE = 36;
const LISTBOX_MAX_ITEMS = 8;

const VirtualizedListbox = forwardRef(function VirtualizedListbox(props, ref) {
  const { children, ...other } = props;
  const items = Array.isArray(children) ? children : [];
  const height = Math.min(items.length, LISTBOX_MAX_ITEMS) * LISTBOX_ITEM_SIZE;

  return (
    <div ref={ref} {...other}>
      <FixedSizeList
        height={height}
        itemCount={items.length}
        itemSize={LISTBOX_ITEM_SIZE}
        width="100%"
        overscanCount={5}
      >
        {({ index, style }) => (
          <div style={{ ...style, overflow: "hidden" }}>{items[index]}</div>
        )}
      </FixedSizeList>
    </div>
  );
});

// ─── Mapping instruction rows ─────────────────────────────────────────────────
// ─── Excel-like sample table data ───────────────────────────────────────────
const SHEET1_SAMPLE = [
  { col: "A", header: "Company ID", rows: ["COMP001", "COMP002", "COMP003"] },
  { col: "B", header: "Company Name", rows: ["Tata Motors", "Reliance Ind.", "Infosys Ltd."] },
];
const SHEET2_SAMPLE = [
  { col: "A", header: "Email Address", rows: ["admin@company.com", "ops@company.com", "info@company.com"] },
];

// Shared cell style for the Excel-like look
const excelHeaderCellSx = (theme) => ({
  fontWeight: 700,
  fontSize: "0.7rem",
  py: 0.5,
  px: 1,
  background:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.success.main, 0.15)
      : "#e2efda",
  color:
    theme.palette.mode === "dark"
      ? theme.palette.success.light
      : "#1e4620",
  borderColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.divider, 0.2)
      : "#c6dfc0",
  whiteSpace: "nowrap",
  letterSpacing: "0.3px",
});

const excelColHeaderSx = (theme) => ({
  fontWeight: 700,
  fontSize: "0.65rem",
  py: 0.3,
  px: 1,
  background:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.grey[700], 0.5)
      : "#f0f0f0",
  color: theme.palette.text.secondary,
  borderColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.divider, 0.2)
      : "#d4d4d4",
  textAlign: "center",
  whiteSpace: "nowrap",
});

const excelDataCellSx = (theme) => ({
  fontSize: "0.7rem",
  py: 0.4,
  px: 1,
  borderColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.divider, 0.15)
      : "#e0e0e0",
  color: theme.palette.text.primary,
  whiteSpace: "nowrap",
});

const excelRowNumSx = (theme) => ({
  fontSize: "0.65rem",
  py: 0.4,
  px: 0.75,
  background:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.grey[700], 0.5)
      : "#f0f0f0",
  borderColor:
    theme.palette.mode === "dark"
      ? alpha(theme.palette.divider, 0.2)
      : "#d4d4d4",
  color: theme.palette.text.secondary,
  textAlign: "center",
  fontWeight: 600,
  width: 28,
});

const AddClientModal = ({ open, onClose, onEditClient }) => {
  const [clientName, setClientName] = useState("");
  const [subscriptionDate, setSubscriptionDate] = useState({
    startDate: format(new Date(), "yyyy-MM-dd HH:mm:ss"),
    endDate: format(addYears(new Date(), 1), "yyyy-MM-dd HH:mm:ss"),
  });

  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [singleCompany, setSingleCompany] = useState("");
  const [isExcelMode, setIsExcelMode] = useState(false);
  const [emailId, setEmailId] = useState("");
  const [emails, setEmails] = useState([]);

  // drag-and-drop state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [showMappingRules, setShowMappingRules] = useState(false);
  const dragCounter = useRef(0);

  const fileInputRef = useRef(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { mutate: addClient, isLoading: loading } = useApiMutation({
    mutationFn: addNewClient,
    onSuccess: (response) => {
      if (response.statusCode === 1) {
        snack.success(response.message);
        fetchClientData(true);

        // Build a row object for the edit modal
        const newClientId = response.clientId || response.client_id;
        handleClose();

        // Open edit page for the newly created client
        if (newClientId && onEditClient) {
          onEditClient({
            clientId: newClientId,
            clientName: clientName,
            fromDate: subscriptionDate.startDate,
            toDate: subscriptionDate.endDate,
          });
        }
      }
    },
    onError: () => {
      snack.error("Something went wrong.");
    },
  });
  const [isError, setIsError] = useState(false);
  const [mailerLogic, setMailerLogic] = useState("H");
  const [mailerFormat, setMailerFormat] = useState("POH22");
  const [onlineCluster, setOnlineCluster] = useState("");
  const [printCluster, setPrintCluster] = useState("");

  const { fetchClientData, allCompanyData, fetchAllCompanyData, mailerLogicData, fetchMailerLogicData } = useStore();

  // Company dropdown options
  const [companyOptions, setCompanyOptions] = useState([]);

  useEffect(() => {
    if (!allCompanyData.length) {
      fetchAllCompanyData();
    }
    if (!mailerLogicData?.length) {
      fetchMailerLogicData();
    }
  }, []);

  useEffect(() => {
    if (allCompanyData.length) {
      const formattedData = allCompanyData.map((item) => ({
        ...item,
        displayName: `${item.companyId} - ${item.companyName}`,
      }));
      setCompanyOptions(formattedData);
    }
  }, [allCompanyData]);

  // TanStack Query for dropdown data
  const { data: mailerFormatOptions = [] } = useApiQuery({
    key: ["mailerFormatDDL", mailerLogic],
    apiFn: getMailerFormatDDL,
    params: mailerLogic,
    enabled: !!mailerLogic,
  });

  const { data: onlineClusterListArray = [] } = useApiQuery({
    key: ["onlineClustersDDL"],
    apiFn: getOnlineClustersDDL,
  });

  const { data: printClusterArray = [] } = useApiQuery({
    key: ["printClustersDDL"],
    apiFn: getPrintClustersDDL,
  });

  const filteredFormats = mailerFormatOptions;

  // ─── Parse uploaded Excel ──────────────────────────────────────────────────
  const processExcelFile = useCallback((file) => {
    if (!file) return;
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      snack.error("Please upload a valid Excel (.xlsx / .xls) file");
      return;
    }
    const reader = new FileReader();
    reader.onload = (evt) => {
      const binaryString = evt.target.result;
      const wb = XLSX.read(binaryString, { type: "binary" });

      const companySheet = wb.Sheets[wb.SheetNames[0]];
      const companyData = XLSX.utils.sheet_to_json(companySheet, {
        header: 1,
      });

      const emailsSheet = wb.Sheets[wb.SheetNames[1]];
      const emailsData = XLSX.utils.sheet_to_json(emailsSheet, {
        header: 1,
      });

      const company = companyData.slice(1).map((row) => ({
        companyId: row[0]?.toString().trim(),
        companyName: row[1]?.toString().trim(),
      }));

      const parsedEmails = emailsData.slice(1).map((row) => ({
        email: row[0]?.toString().trim(),
      }));

      setEmails(parsedEmails.map((i) => i.email).filter(Boolean));
      setSelectedCompanies(company.map((i) => i.companyId).filter(Boolean));
      setSingleCompany("");
      setIsExcelMode(true);
      setUploadedFileName(file.name);
    };
    reader.readAsBinaryString(file);
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    processExcelFile(file);
  };

  // ─── Drag & Drop handlers ─────────────────────────────────────────────────
  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.items?.length) setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      dragCounter.current = 0;
      const file = e.dataTransfer.files?.[0];
      processExcelFile(file);
    },
    [processExcelFile]
  );

  const handleClose = () => {
    onClose();
    setClientName("");
    setSelectedCompanies([]);
    setSingleCompany("");
    setIsExcelMode(false);
    setEmails([]);
    setEmailId("");
    setIsError(false);
    setPrintCluster("");
    setOnlineCluster("");
    setMailerLogic("H");
    setMailerFormat("POH22");
    setUploadedFileName("");
    setShowMappingRules(false);
  };

  const extractEmails = (emails) => {
    if (!Array.isArray(emails)) return [];
    return [
      ...new Set(
        emails
          .filter((email) => email != null && email !== "")
          .map((email) => {
            if (typeof email === "string") return email.trim();
            if (email?.email && typeof email.email === "string")
              return email.email.trim();
            return null;
          })
          .filter((email) => email != null && email !== "")
      ),
    ];
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!emails.length) {
      setIsError(true);
      return;
    }

    const companies = isExcelMode
      ? [...new Set(selectedCompanies)]
      : singleCompany
        ? [singleCompany]
        : [];

    const requestData = {
      clientName,
      startDate: subscriptionDate.startDate,
      endDate: subscriptionDate.endDate,
      companies,
      emailIds: extractEmails(emails),
      mailerLogic,
      mailerFormat,
    };
    if (onlineCluster) requestData.onlineClusterId = onlineCluster;
    if (printCluster) requestData.printClusterId = printCluster;

    addClient(requestData);
  };

  const handleEmailChange = (e) => {
    setEmailId(e.target.value);
  };

  const handleAddEmails = () => {
    const newEmails = emailId
      .split(/[,;\s*]+/)
      .map((email) => email.trim())
      .filter((email) => email && email.includes("@"));
    const uniqueNewEmails = [...new Set([...emails, ...newEmails])];
    setEmails(uniqueNewEmails);
    setEmailId("");
  };

  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setEmails([]);
    setSelectedCompanies([]);
    setSingleCompany("");
    setIsExcelMode(false);
    setUploadedFileName("");
  };

  // ─── Parsed counts for status indicator ────────────────────────────────────
  const parsedCompanyCount = isExcelMode ? selectedCompanies.length : 0;
  const parsedEmailCount = isExcelMode ? emails.length : 0;

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          onDragEnter: handleDragEnter,
          onDragLeave: handleDragLeave,
          onDragOver: handleDragOver,
          onDrop: handleDrop,
          sx: { position: "relative", overflow: "hidden" },
        }}
      >
        {/* ── Full-dialog drag overlay ─────────────────────────── */}
        <Fade in={isDragging}>
          <Box
            sx={(theme) => ({
              position: "absolute",
              inset: 0,
              zIndex: 1300,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background:
                theme.palette.mode === "dark"
                  ? "rgba(0,0,0,0.75)"
                  : "rgba(255,255,255,0.88)",
              backdropFilter: "blur(4px)",
              border: "3px dashed",
              borderColor: "primary.main",
              borderRadius: "inherit",
              pointerEvents: "none",
            })}
          >
            <CloudUploadOutlinedIcon
              sx={{ fontSize: "3rem", color: "primary.main", mb: 1 }}
            />
            <Typography variant="body1" sx={{ fontWeight: 700, color: "primary.main" }}>
              Drop your Excel file here
            </Typography>
            <Typography variant="caption" color="text.secondary">
              .xlsx / .xls
            </Typography>
          </Box>
        </Fade>

        {/* hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          accept=".xlsx,.xls"
          onChange={handleFileUpload}
          style={{ display: "none" }}
        />

        <DialogTitle
          sx={(theme) => ({
            fontSize: "0.95rem",
            fontWeight: 700,
            color: "primary.main",
            borderLeft: "3px solid transparent",
            borderImage: "var(--gradient-primary) 1",
            py: 1.5,
            background:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.primary.main, 0.06)
                : alpha(theme.palette.primary.main, 0.03),
          })}
        >
          Add Client
        </DialogTitle>

        <form onSubmit={handleSave}>
          <DialogContent
            sx={(theme) => ({
              border: "1px solid",
              borderColor: alpha(theme.palette.divider, 0.15),
              borderRadius: "6px",
              p: 1.5,
              m: 1,
            })}
          >
            {/* ══════ Excel Upload Card ══════ */}
            <Box
              sx={(theme) => ({
                mb: 2,
                p: 1.5,
                borderRadius: "12px",
                border: "1px solid",
                borderColor: alpha(theme.palette.primary.main, 0.12),
                background:
                  theme.palette.mode === "dark"
                    ? alpha(theme.palette.primary.main, 0.04)
                    : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha("#f8fafc", 0.9)} 100%)`,
              })}
            >
              {/* Card header */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: isExcelMode ? 1 : 0,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box
                    sx={(theme) => ({
                      width: 30,
                      height: 30,
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: alpha(theme.palette.primary.main, 0.1),
                    })}
                  >
                    <CloudUploadOutlinedIcon sx={{ fontSize: "1rem", color: "primary.main" }} />
                  </Box>
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 700, fontSize: "0.8rem", color: "text.primary", lineHeight: 1.2 }}
                    >
                      Import via Excel
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.68rem" }}>
                      Drag & drop anywhere or use buttons
                    </Typography>
                  </Box>
                </Box>

                {/* Action buttons */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => fileInputRef.current?.click()}
                    startIcon={<CloudUploadOutlinedIcon sx={{ fontSize: "0.9rem !important" }} />}
                    sx={{
                      textTransform: "none",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      borderRadius: "8px",
                      px: 1.5,
                      py: 0.4,
                      color: "primary.main",
                      borderColor: (t) => alpha(t.palette.primary.main, 0.3),
                      "&:hover": {
                        borderColor: "primary.main",
                        background: (t) => alpha(t.palette.primary.main, 0.06),
                      },
                    }}
                  >
                    {isExcelMode ? "Replace" : "Upload"}
                  </Button>

                  <Tooltip title="Download sample Excel" placement="top">
                    <Button
                      component="a"
                      href="/newClientSamplebook.xlsx"
                      download="newClientSamplebook.xlsx"
                      size="small"
                      variant="text"
                      startIcon={<DownloadIcon sx={{ fontSize: "0.9rem !important" }} />}
                      sx={{
                        textTransform: "none",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        borderRadius: "8px",
                        px: 1.2,
                        py: 0.4,
                        color: "text.secondary",
                        "&:hover": {
                          color: "primary.main",
                          background: (t) => alpha(t.palette.primary.main, 0.06),
                        },
                      }}
                    >
                      Sample
                    </Button>
                  </Tooltip>

                  <Tooltip title="Excel format guide" placement="top">
                    <IconButton
                      size="small"
                      onClick={() => setShowMappingRules((v) => !v)}
                      sx={(theme) => ({
                        borderRadius: "8px",
                        width: 28,
                        height: 28,
                        color: showMappingRules ? "primary.main" : "text.secondary",
                        background: showMappingRules
                          ? alpha(theme.palette.primary.main, 0.08)
                          : "transparent",
                        transition: "all 0.2s",
                        "&:hover": {
                          color: "primary.main",
                          background: alpha(theme.palette.primary.main, 0.08),
                        },
                      })}
                    >
                      <InfoOutlinedIcon sx={{ fontSize: "1rem" }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              {/* File status chip */}
              {isExcelMode && (
                <Chip
                  icon={<CheckCircleOutlineIcon sx={{ fontSize: "0.85rem !important" }} />}
                  label={`${uploadedFileName} · ${parsedCompanyCount} companies · ${parsedEmailCount} emails`}
                  size="small"
                  color="success"
                  variant="outlined"
                  onDelete={handleClearFile}
                  deleteIcon={
                    <Tooltip title="Remove file" placement="top">
                      <ClearIcon sx={{ fontSize: "0.85rem !important" }} />
                    </Tooltip>
                  }
                  sx={{ fontWeight: 500, fontSize: "0.7rem", ml: 0.5 }}
                />
              )}

              {/* Mapping instructions collapse */}
              <Collapse in={showMappingRules} timeout={300}>
                <Box
                  sx={(theme) => ({
                    mt: 1.5,
                    p: 1.5,
                    borderRadius: "8px",
                    border: "1px solid",
                    borderColor: alpha(theme.palette.divider, 0.12),
                    background:
                      theme.palette.mode === "dark"
                        ? alpha(theme.palette.background.paper, 0.5)
                        : "#fff",
                  })}
                >
                  <Box sx={{ display: "flex", gap: 3 }}>
                    {/* Sheet 1 */}
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
                        <TableChartOutlinedIcon sx={{ fontSize: "0.9rem", color: "success.main" }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "success.main" }}>
                          Sheet 1 — Companies
                        </Typography>
                      </Box>
                      <TableContainer
                        sx={(theme) => ({
                          borderRadius: "6px",
                          border: "1px solid",
                          borderColor:
                            theme.palette.mode === "dark"
                              ? alpha(theme.palette.divider, 0.2)
                              : "#d4d4d4",
                          mb: 0.5,
                        })}
                      >
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell sx={excelColHeaderSx} />
                              {SHEET1_SAMPLE.map((s) => (
                                <TableCell key={s.col} sx={excelColHeaderSx}>{s.col}</TableCell>
                              ))}
                            </TableRow>
                            <TableRow>
                              <TableCell sx={excelRowNumSx}>1</TableCell>
                              {SHEET1_SAMPLE.map((s) => (
                                <TableCell key={s.col} sx={excelHeaderCellSx}>{s.header}</TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {SHEET1_SAMPLE[0].rows.map((_, ri) => (
                              <TableRow key={ri}>
                                <TableCell sx={excelRowNumSx}>{ri + 2}</TableCell>
                                {SHEET1_SAMPLE.map((s) => (
                                  <TableCell key={s.col} sx={excelDataCellSx}>{s.rows[ri]}</TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                      <Typography variant="caption" sx={{ color: "text.disabled", fontStyle: "italic", pl: 0.5 }}>
                        Row 1 = header (skipped). One company per row.
                      </Typography>
                    </Box>

                    {/* Sheet 2 */}
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
                        <TableChartOutlinedIcon sx={{ fontSize: "0.9rem", color: "info.main" }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "info.main" }}>
                          Sheet 2 — Emails
                        </Typography>
                      </Box>
                      <TableContainer
                        sx={(theme) => ({
                          borderRadius: "6px",
                          border: "1px solid",
                          borderColor:
                            theme.palette.mode === "dark"
                              ? alpha(theme.palette.divider, 0.2)
                              : "#d4d4d4",
                          mb: 0.5,
                        })}
                      >
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell sx={excelColHeaderSx} />
                              {SHEET2_SAMPLE.map((s) => (
                                <TableCell key={s.col} sx={excelColHeaderSx}>{s.col}</TableCell>
                              ))}
                            </TableRow>
                            <TableRow>
                              <TableCell sx={excelRowNumSx}>1</TableCell>
                              {SHEET2_SAMPLE.map((s) => (
                                <TableCell key={s.col} sx={excelHeaderCellSx}>{s.header}</TableCell>
                              ))}
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {SHEET2_SAMPLE[0].rows.map((_, ri) => (
                              <TableRow key={ri}>
                                <TableCell sx={excelRowNumSx}>{ri + 2}</TableCell>
                                {SHEET2_SAMPLE.map((s) => (
                                  <TableCell key={s.col} sx={excelDataCellSx}>{s.rows[ri]}</TableCell>
                                ))}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                      <Typography variant="caption" sx={{ color: "text.disabled", fontStyle: "italic", pl: 0.5 }}>
                        Row 1 = header (skipped). One email per row.
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Collapse>
            </Box>

            {/* ══════ OR ENTER MANUALLY divider ══════ */}
            <Divider sx={{ mb: 2 }}>
              <Chip
                label="OR ENTER MANUALLY"
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 600, fontSize: "0.7rem", letterSpacing: "0.5px" }}
              />
            </Divider>

            <Grid container spacing={2.5}>
              {/* ── Basket Name ─────────────────────────────────────── */}
              <Grid item xs={12}>
                <TextField
                  label="Basket Name"
                  fullWidth
                  variant="outlined"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                  size="small"
                />
              </Grid>

              <Grid item xs={6}>
                <BaseDatePicker
                  showTime
                  label="Start Date"
                  fullWidth
                  value={subscriptionDate.startDate}
                  onChange={(value) =>
                    setSubscriptionDate((prev) => ({
                      ...prev,
                      startDate: value,
                    }))
                  }
                  required
                  size="small"
                />
              </Grid>
              <Grid item xs={6}>
                <BaseDatePicker
                  showTime
                  label="End Date"
                  fullWidth
                  value={subscriptionDate.endDate}
                  onChange={(value) =>
                    setSubscriptionDate((prev) => ({
                      ...prev,
                      endDate: value,
                    }))
                  }
                  required
                  size="small"
                />
              </Grid>

              {/* ── Company selector (switches based on mode) ─────── */}
              <Grid item xs={6}>
                {isExcelMode ? (
                  <CustomMultiSelect
                    title="Company Ids (from Excel)"
                    options={companyOptions}
                    selectedItems={selectedCompanies}
                    setSelectedItems={setSelectedCompanies}
                    keyId="companyId"
                    keyName="displayName"
                    dropdownWidth="100%"
                    dropdownToggleWidth="100%"
                    height={25}
                  />
                ) : (
                  <Autocomplete
                    options={companyOptions}
                    getOptionLabel={(option) => option.displayName || ""}
                    value={companyOptions.find((c) => c.companyId === singleCompany) || null}
                    onChange={(_, newVal) => setSingleCompany(newVal?.companyId || "")}
                    renderInput={(params) => (
                      <TextField {...params} label="Company" size="small" />
                    )}
                    size="small"
                    isOptionEqualToValue={(option, value) => option.companyId === value.companyId}
                    ListboxComponent={VirtualizedListbox}
                    renderOption={(props, option) => (
                      <li {...props} key={option.companyId} style={{ fontSize: "0.85rem" }}>
                        {option.displayName}
                      </li>
                    )}
                    filterOptions={(options, { inputValue }) => {
                      if (!inputValue) return options;
                      const lower = inputValue.toLowerCase();
                      return options.filter((o) =>
                        o.displayName?.toLowerCase().includes(lower)
                      );
                    }}
                  />
                )}
              </Grid>

              {/* ── Emails ──────────────────────────────────────────── */}
              <Grid item xs={6}>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                  <TextField
                    label="Email IDs"
                    fullWidth
                    variant="outlined"
                    type="email"
                    value={emailId}
                    onChange={handleEmailChange}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <MailIcon
                            color={emails?.length ? "primary" : "action"}
                            fontSize="small"
                          />
                        </InputAdornment>
                      ),
                    }}
                    helperText={isError && "Please provide at least an email."}
                    error={isError}
                  />
                  <Button
                    onClick={handleAddEmails}
                    size="small"
                    variant="outlined"
                    startIcon={<AddCircleOutlineIcon />}
                    sx={{ height: 40, whiteSpace: "nowrap" }}
                  >
                    Add
                  </Button>
                </Box>
                {emails.length > 0 && (
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 0.5,
                      mt: 1,
                      p: 1,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 1,
                      maxHeight: 120,
                      overflowY: "auto",
                    }}
                  >
                    {emails.map((email, index) => (
                      <Chip
                        key={index}
                        label={email}
                        size="small"
                        color="primary"
                        variant="outlined"
                        onDelete={() => {
                          setEmails((prev) =>
                            prev.filter((_, i) => i !== index)
                          );
                        }}
                      />
                    ))}
                  </Box>
                )}
              </Grid>

              {/* ── Mailer Format & Logic ───────────────────────────── */}
              <Grid item xs={12}>
                <Box sx={{ display: "flex", gap: 3, alignItems: "center" }}>
                  <Box sx={{ flex: 1 }}>
                    <SingleSelectDropdown
                      label="name"
                      id="formatId"
                      options={filteredFormats || []}
                      value={mailerFormat}
                      onChange={(e) => setMailerFormat(e.target.value)}
                      inputLabel={"Mailer Format"}
                    />
                  </Box>

                  <Box sx={{ display: "flex", gap: 1, flex: 1 }}>
                    <Box sx={{ flex: 1 }}>
                      <SingleSelectDropdown
                        label="name"
                        id="logicId"
                        options={mailerLogicData || []}
                        value={mailerLogic}
                        onChange={(e) => setMailerLogic(e.target.value)}
                        inputLabel={"Mailer Logic"}
                      />
                    </Box>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<PreviewIcon />}
                      onClick={() => setPreviewOpen(true)}
                      sx={{ height: 40, whiteSpace: "nowrap" }}
                    >
                      View
                    </Button>
                  </Box>
                </Box>
              </Grid>

              {/* ── Clusters ───────────────────────────────────────── */}
              <Grid item xs={6}>
                <SingleSelectDropdown
                  label="clusterName"
                  id="clusterId"
                  options={onlineClusterListArray || []}
                  value={onlineCluster}
                  onChange={(e) => setOnlineCluster(e.target.value)}
                  inputLabel={"Online Cluster"}
                />
              </Grid>
              <Grid item xs={6}>
                <SingleSelectDropdown
                  label="clusterName"
                  id="clusterId"
                  options={printClusterArray || []}
                  value={printCluster}
                  onChange={(e) => setPrintCluster(e.target.value)}
                  inputLabel={"Print Cluster"}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 2, pb: 1.5 }}>
            <Button
              onClick={handleClose}
              size="small"
              variant="outlined"
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderRadius: "6px",
              }}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant={loading ? "outlined" : "contained"}
              type="submit"
              startIcon={
                loading ? (
                  <CircularProgress size="0.9em" color="inherit" />
                ) : (
                  <SaveOutlinedIcon sx={{ fontSize: "1rem" }} />
                )
              }
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderRadius: "6px",
                px: 2,
                ...(!loading && {
                  background: "var(--gradient-primary)",
                  "&:hover": {
                    background: "var(--gradient-primary)",
                    filter: "brightness(1.1)",
                  },
                }),
              }}
            >
              Save
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <MailPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        clientId="DEMC"
        fromDate={subscriptionDate.startDate}
        toDate={subscriptionDate.endDate}
        mailerLogic={mailerLogic}
        mailerFormat={mailerFormat}
      />
    </>
  );
};

AddClientModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onEditClient: PropTypes.func,
};
export default AddClientModal;
