import { useState, useCallback, useEffect, useRef } from "react";
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Collapse,
    Divider,
    IconButton,
    Paper,
    Stack,
    Tooltip,
    Typography,
    alpha,
    useTheme,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
} from "@mui/material";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import DownloadIcon from "@mui/icons-material/Download";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import HistoryIcon from "@mui/icons-material/History";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import CloseIcon from "@mui/icons-material/Close";
import ExcelUploadInput from "./ExcelUploadInput";
import ResearchAutomationGrid from "./ResearchAutomationGrid";
import { snack } from "../../../@core/providers/SnackProvider";
import {
    generateReport,
    validateExcel,
    triggerBlobDownload,
    downloadFormatTemplate,
} from "../../../api/reportAutomation/reportAutomationApi";

const ResearchAutomation = () => {
    const [data, setData] = useState([]);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState("");
    const [progress, setProgress] = useState(0);
    const [validationResult, setValidationResult] = useState(null);
    const [generatedReport, setGeneratedReport] = useState(null);
    const [showHistory, setShowHistory] = useState(false);
    const [formatLoading, setFormatLoading] = useState(false);
    const uploadRef = useRef(null);
    const theme = useTheme();

    // ── Helpers ────────────────────────────────────────────────────
    const hasFile = Boolean(file);
    const isGenerating = loading === "generating";
    const isValidating = loading === "validating";
    const isReady = hasFile && validationResult?.ok && !loading;

    // ── Download Excel Format Template ─────────────────────────────
    const handleDownloadFormat = useCallback(async () => {
        setFormatLoading(true);
        try {
            const response = await downloadFormatTemplate();
            const disposition = response.headers?.["content-disposition"] || "";
            const match = disposition.match(/filename=(.+)/);
            const filename = match ? match[1] : "Input_Template.xlsx";
            triggerBlobDownload(response.data, filename);
            snack.success("Template downloaded successfully!");
        } catch (err) {
            const status = err?.response?.status;
            const detail = err?.response?.data?.detail || err?.response?.data?.message || err?.message;
            const isBackendOrNetwork = status >= 500 || status === 404 || !err?.response;
            const message = isBackendOrNetwork
                ? "Could not download the template. The service may be temporarily unavailable—please try again in a moment."
                : detail
                    ? `Download failed: ${detail}`
                    : "Could not download the template. Please try again.";
            snack.error(message);
        } finally {
            setFormatLoading(false);
        }
    }, []);

    // ── Clear ALL Data (edge case fix) ─────────────────────────────
    const handleClearAll = useCallback(() => {
        setData([]);
        setFile(null);
        setValidationResult(null);
        setGeneratedReport(null);
        setProgress(0);
        setLoading("");
        // Clear the upload component's internal state via ref
        if (uploadRef.current) {
            uploadRef.current.clearFile();
        }
        snack.success("All data cleared.");
    }, []);

    // ── Auto-Validate when file is uploaded ────────────────────────
    useEffect(() => {
        if (!file) {
            setValidationResult(null);
            return;
        }

        const autoValidate = async () => {
            setLoading("validating");
            try {
                const result = await validateExcel(file, "BAJAJ1258");
                setValidationResult(result);
                if (result?.ok) {
                    snack.success(result.message || "Validation passed! Ready to upload.");
                } else {
                    const errors = result?.issues?.errors || [];
                    snack.warning(
                        `Validation found ${errors.length} issue(s). Please fix the errors shown below and try again.`
                    );
                }
            } catch (err) {
                const status = err?.response?.status;
                const errMsg = err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Validation failed";
                const isBackendOrNetwork = status >= 500 || status === 404 || !err?.response;
                const message = isBackendOrNetwork
                    ? "Validation service is temporarily unavailable. Please check your connection and try again in a moment."
                    : `Validation failed: ${errMsg}`;
                // Set validationResult with error so the UI banner shows up
                setValidationResult({
                    ok: false,
                    status: "Validation Failed",
                    message: errMsg,
                    issues: {
                        error_count: 1,
                        warning_count: 0,
                        errors: [errMsg],
                        warnings: [],
                    },
                });
                snack.error(message);
            } finally {
                setLoading("");
            }
        };

        autoValidate();
    }, [file]);

    // ── Submit / Generate Report ───────────────────────────────────
    const handleSubmit = useCallback(async () => {
        if (!file) {
            snack.warning("No data to submit. Upload a file first.");
            return;
        }
        setLoading("generating");
        setProgress(0);

        const timer = setInterval(() => {
            setProgress((old) => {
                if (old >= 99) return old;
                const diff =
                    old < 60
                        ? Math.random() * 5 + 3
                        : old < 85
                            ? Math.random() * 2 + 1
                            : Math.random() * 0.5 + 0.1;
                return Math.min(old + diff, 99);
            });
        }, 600);

        try {
            const response = await generateReport(file, "BAJAJ1258");
            clearInterval(timer);
            setProgress(100);

            const disposition = response.headers?.["content-disposition"] || "";
            const match = disposition.match(/filename=(.+)/);
            const downloadName = match
                ? match[1]
                : `${file.name.replace(/\.[^.]+$/, "")}_report.pptx`;

            setGeneratedReport({ data: response.data, name: downloadName });
            snack.success("Report generated successfully!");
        } catch (err) {
            clearInterval(timer);
            setProgress(0);
            const status = err?.response?.status;
            let errMsg = "Report generation failed.";
            if (err?.response?.data) {
                if (err.response.data instanceof Blob) {
                    try {
                        const text = await err.response.data.text();
                        const parsed = JSON.parse(text);
                        errMsg = parsed.detail || parsed.message || errMsg;
                    } catch {
                        /* ignore parse errors */
                    }
                } else {
                    errMsg = err.response.data.detail || err.response.data.message || errMsg;
                }
            } else if (err?.message) {
                errMsg = err.message;
            }
            const isBackendOrNetwork = status >= 500 || status === 404 || !err?.response;
            const message = isBackendOrNetwork
                ? "Report generation failed. The server may be busy or temporarily unavailable—please try again in a moment."
                : errMsg;
            snack.error(message);
        } finally {
            setLoading("");
        }
    }, [file]);

    const handleDownloadReport = useCallback(() => {
        if (generatedReport) {
            triggerBlobDownload(generatedReport.data, generatedReport.name);
        }
    }, [generatedReport]);

    // ── Workflow Steps Indicator ───────────────────────────────────
    const steps = [
        { label: "Upload", done: hasFile, active: !hasFile && !loading },
        { label: "Validate", done: validationResult?.ok === true, active: isValidating },
        { label: "Generate", done: Boolean(generatedReport), active: isGenerating },
    ];

    return (
        <Stack direction="column" gap={2} sx={{ pt: 2 }}>
            {/* ── Header: title + workflow only, sober style ── */}
            <Box
                component={Paper}
                elevation={0}
                variant="outlined"
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 2,
                    px: 2.5,
                    py: 1.5,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: theme.palette.divider,
                    backgroundColor: theme.palette.background.paper,
                }}
            >
                {/* Left — Title (fixed width so center stays centered) */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0, flex: "1 1 0" }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                            color: "primary.main",
                            flexShrink: 0,
                        }}
                    >
                        <SmartToyIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box minWidth={0}>
                        <Typography variant="subtitle1" fontWeight={600} color="text.primary" noWrap>
                            Report Automation
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                            Upload Excel · Validate · Generate PowerPoint
                        </Typography>
                    </Box>
                </Box>

                {/* Center — Workflow steps with progress lines */}
                <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
                    {steps.map((step, i) => {
                        const isUploadStep = step.label === "Upload";
                        const showSpinner =
                            step.active &&
                            (isUploadStep ? isValidating : true);
                        return (
                            <Box key={step.label} sx={{ display: "flex", alignItems: "center" }}>
                                {/* Progress line before step (except first) */}
                                {i > 0 && (
                                    <Box
                                        sx={{
                                            width: 32,
                                            height: 3,
                                            mx: 0.75,
                                            borderRadius: 2,
                                            bgcolor: "action.hover",
                                            overflow: "hidden",
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: "100%",
                                                height: "100%",
                                                borderRadius: 2,
                                                bgcolor: steps[i - 1].done ? "success.main" : "transparent",
                                                transition: "background 0.25s ease",
                                            }}
                                        />
                                    </Box>
                                )}
                                <Chip
                                    label={step.label}
                                    size="small"
                                    icon={
                                        step.done ? (
                                            <CheckCircleOutlineIcon sx={{ fontSize: "14px !important" }} />
                                        ) : showSpinner ? (
                                            <CircularProgress size={10} sx={{ ml: 0.5 }} />
                                        ) : undefined
                                    }
                                    sx={{
                                        fontWeight: 600,
                                        fontSize: "0.75rem",
                                        height: 28,
                                        borderRadius: 999,
                                        px: 1.5,
                                        transition: "all 0.2s ease",
                                        ...(step.done && {
                                            bgcolor: alpha(theme.palette.success.main, 0.12),
                                            color: theme.palette.success.main,
                                            border: "1px solid",
                                            borderColor: alpha(theme.palette.success.main, 0.4),
                                        }),
                                        ...(step.active && !step.done && {
                                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                                            color: theme.palette.primary.main,
                                            border: "1px solid",
                                            borderColor: alpha(theme.palette.primary.main, 0.35),
                                        }),
                                        ...(!step.done && !step.active && {
                                            bgcolor: "action.hover",
                                            color: "text.disabled",
                                            border: "1px solid",
                                            borderColor: "divider",
                                        }),
                                    }}
                                />
                            </Box>
                        );
                    })}
                </Box>

                {/* Right: Clear all (same flex as left so center stays middle) */}
                <Box sx={{ display: "flex", justifyContent: "flex-end", minWidth: 0, flex: "1 1 0" }}>
                    <Tooltip title="Clear all" arrow>
                        <IconButton
                            size="small"
                            onClick={handleClearAll}
                            disabled={!hasFile && !data.length && !validationResult && !generatedReport}
                            sx={{
                                color: "text.secondary",
                                "&:hover": { bgcolor: "action.hover", color: "text.primary" },
                                "&.Mui-disabled": { color: "text.disabled" },
                            }}
                        >
                            <DeleteOutlineIcon sx={{ fontSize: 22 }} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* ── Upload card (drag-drop + download template) and Generate box ── */}
            <Box sx={{ display: "flex", gap: 2, alignItems: "stretch" }}>
                {/* Left — Upload card with template link inside */}
                <Box
                    component={Paper}
                    elevation={0}
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        borderRadius: 2.5,
                        border: "1px solid",
                        borderColor: theme.palette.divider,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <Box sx={{ flex: 1, p: 1.5, display: "flex", flexDirection: "column" }}>
                        <ExcelUploadInput ref={uploadRef} setData={setData} setFile={setFile} />
                    </Box>
                    <Box
                        sx={{
                            px: 1.5,
                            py: 1.25,
                            borderTop: "1px solid",
                            borderColor: "divider",
                            bgcolor: alpha(theme.palette.background.default, 0.5),
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.75,
                        }}
                    >
                        <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
                            Need the format?
                        </Typography>
                        <Button
                            size="small"
                            variant="text"
                            startIcon={
                                formatLoading ? (
                                    <CircularProgress size={14} color="inherit" />
                                ) : (
                                    <DownloadIcon sx={{ fontSize: 16 }} />
                                )
                            }
                            onClick={handleDownloadFormat}
                            disabled={formatLoading}
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: "0.8125rem",
                                minWidth: 0,
                                px: 1.6,
                                py: 0.5,
                                borderRadius: 999,
                                bgcolor: alpha(theme.palette.primary.main, 0.14),
                                color: "primary.main",
                                boxShadow: `0 0 0 1px ${alpha(theme.palette.primary.main, 0.35)}`,
                                "&:hover": {
                                    bgcolor: alpha(theme.palette.primary.main, 0.24),
                                    boxShadow: `0 0 0 1px ${alpha(theme.palette.primary.main, 0.45)}`,
                                },
                                "& .MuiButton-startIcon": {
                                    mr: 0.75,
                                },
                            }}
                        >
                            Download template
                        </Button>
                    </Box>
                </Box>

                {/* Right — Generate box (enhanced) */}
                <Box
                    component={Paper}
                    elevation={0}
                    sx={{
                        borderRadius: 2.5,
                        border: "1px solid",
                        borderColor: theme.palette.divider,
                        p: 2,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: 1.75,
                        minWidth: 200,
                        bgcolor: theme.palette.background.paper,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 0.5,
                        }}
                    >
                        <AutoFixHighIcon sx={{ fontSize: 20, color: "primary.main" }} />
                        <Typography
                            variant="caption"
                            fontWeight={700}
                            sx={{
                                color: "text.secondary",
                                textTransform: "uppercase",
                                letterSpacing: "0.08em",
                            }}
                        >
                            Generate
                        </Typography>
                    </Box>
                    <Divider sx={{ width: "100%", mb: 1 }} />
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mb: 0.5, lineHeight: 1.4, textAlign: "center" }}
                    >
                        Step 3 · Generate a PowerPoint report from the validated Excel file.
                    </Typography>
                    <Tooltip
                        title={
                            !hasFile
                                ? "Upload a file first"
                                : !validationResult?.ok
                                    ? "File must pass validation"
                                    : isGenerating
                                        ? "Generating..."
                                        : "Generate PowerPoint report"
                        }
                        arrow
                    >
                        <span style={{ width: "100%" }}>
                            <Button
                                fullWidth
                                size="medium"
                                variant="contained"
                                startIcon={
                                    isGenerating ? (
                                        <CircularProgress size={18} sx={{ color: "#fff" }} />
                                    ) : (
                                        <AutoFixHighIcon sx={{ fontSize: 18 }} />
                                    )
                                }
                                onClick={handleSubmit}
                                disabled={!isReady}
                                sx={{
                                    borderRadius: 2,
                                    textTransform: "none",
                                    fontWeight: 600,
                                    fontSize: "0.875rem",
                                    py: 1.25,
                                    background: isReady ? "primary.main" : undefined,
                                    color: isReady ? "primary.contrastText" : undefined,
                                    boxShadow: "none",
                                    "&:hover": {
                                        boxShadow: isReady ? 1 : "none",
                                        bgcolor: isReady ? "primary.dark" : undefined,
                                    },
                                    transition: "all 0.2s ease",
                                }}
                            >
                                {isGenerating ? "Generating…" : "Generate Report"}
                            </Button>
                        </span>
                    </Tooltip>
                    <Tooltip title="Clear all data & reset" arrow>
                        <span style={{ width: "100%" }}>
                            <Button
                                fullWidth
                                size="small"
                                variant="outlined"
                                color="inherit"
                                startIcon={<DeleteSweepIcon sx={{ fontSize: 18 }} />}
                                onClick={handleClearAll}
                                disabled={!hasFile && !data.length && !validationResult && !generatedReport}
                                sx={{
                                    borderRadius: 2,
                                    textTransform: "none",
                                    fontWeight: 500,
                                    fontSize: "0.8125rem",
                                    py: 0.9,
                                    borderColor: "divider",
                                    color: "text.secondary",
                                    "&:hover": {
                                        borderColor: "divider",
                                        bgcolor: "action.hover",
                                        color: "text.primary",
                                    },
                                    transition: "all 0.2s ease",
                                }}
                            >
                                Clear All
                            </Button>
                        </span>
                    </Tooltip>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ textAlign: "center", mt: 0.25 }}
                    >
                        This will remove the uploaded file and any validation results.
                    </Typography>
                </Box>
            </Box>

            {/* ── Validating Indicator ── */}
            {isValidating && (
                <Box
                    component={Paper}
                    elevation={0}
                    sx={{
                        px: 2,
                        py: 1.2,
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: alpha(theme.palette.info.main, 0.3),
                        background: alpha(theme.palette.info.main, 0.04),
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                    }}
                >
                    <CircularProgress size={18} color="info" />
                    <Typography variant="body2" fontWeight={600} color="info.main">
                        Validating your Excel file...
                    </Typography>
                </Box>
            )}

            {/* ── Validation Result Banner ── */}
            {validationResult && !isValidating && (
                <Box
                    component={Paper}
                    elevation={0}
                    sx={{
                        overflow: "hidden",
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: validationResult.ok
                            ? alpha(theme.palette.success.main, 0.3)
                            : alpha(theme.palette.error.main, 0.3),
                        bgcolor: validationResult.ok
                            ? alpha(theme.palette.success.main, 0.06)
                            : alpha(theme.palette.error.main, 0.06),
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, px: 2, py: 1.5 }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                                {validationResult.ok ? (
                                    <CheckCircleOutlineIcon
                                        sx={{ color: theme.palette.success.main, fontSize: 22 }}
                                    />
                                ) : (
                                    <ErrorOutlineIcon
                                        sx={{ color: theme.palette.error.main, fontSize: 22 }}
                                    />
                                )}
                                <Typography
                                    variant="body2"
                                    fontWeight={600}
                                    sx={{
                                        color: validationResult.ok
                                            ? theme.palette.success.main
                                            : theme.palette.error.main,
                                    }}
                                >
                                    {validationResult.status}
                                </Typography>
                                {validationResult.file_info && (
                                    <Chip
                                        label={`${validationResult.file_info.total_rows} rows · ${validationResult.file_info.companies_found} companies`}
                                        size="small"
                                        sx={{
                                            fontWeight: 500,
                                            fontSize: "0.75rem",
                                            height: 24,
                                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                                            color: "primary.main",
                                            border: "1px solid",
                                            borderColor: alpha(theme.palette.primary.main, 0.2),
                                        }}
                                    />
                                )}
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.4 }}>
                                {validationResult.message}
                            </Typography>
                        </Box>
                        {/* Download Template CTA moved inline before close button */}
                        {!validationResult.ok && (
                            <Box
                                sx={{
                                    px: 1.75,
                                    py: 0.25,
                                    borderRadius: 999,
                                    background: alpha(theme.palette.primary.main, 0.04),
                                    border: `1px dashed ${alpha(theme.palette.primary.main, 0.25)}`,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: 1.75,
                                    maxWidth: 640,
                                    width: "100%",
                                }}
                            >
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        flexShrink: 1,
                                        minWidth: 0,
                                    }}
                                >
                                    <Typography
                                        variant="caption"
                                        fontWeight={600}
                                        color="text.secondary"
                                    >
                                        📄 Need the correct format?
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ opacity: 0.7, whiteSpace: "nowrap" }}
                                    >
                                        Download the official Excel template to avoid errors.
                                    </Typography>
                                </Box>
                                <Button
                                    size="small"
                                    variant="text"
                                    startIcon={
                                        formatLoading ? (
                                            <CircularProgress size={12} color="inherit" />
                                        ) : (
                                            <DownloadIcon sx={{ fontSize: 14 }} />
                                        )
                                    }
                                    onClick={handleDownloadFormat}
                                    disabled={formatLoading}
                                    sx={{
                                        textTransform: "none",
                                        fontWeight: 600,
                                        fontSize: "0.7rem",
                                        minWidth: 0,
                                        px: 1.8,
                                        py: 0.15,
                                        borderRadius: 999,
                                        bgcolor: alpha(theme.palette.primary.main, 0.14),
                                        color: "primary.main",
                                        boxShadow: `0 0 0 1px ${alpha(theme.palette.primary.main, 0.35)}`,
                                        whiteSpace: "nowrap",
                                        "&:hover": {
                                            bgcolor: alpha(theme.palette.primary.main, 0.24),
                                            boxShadow: `0 0 0 1px ${alpha(theme.palette.primary.main, 0.45)}`,
                                        },
                                        "& .MuiButton-startIcon": {
                                            mr: 0.4,
                                        },
                                    }}
                                >
                                    Download template
                                </Button>
                            </Box>
                        )}
                        <Tooltip title="Dismiss" arrow>
                            <IconButton
                                size="small"
                                onClick={() => setValidationResult(null)}
                                sx={{
                                    color: "text.secondary",
                                    "&:hover": { bgcolor: "action.hover", color: "text.primary" },
                                }}
                            >
                                <CloseIcon sx={{ fontSize: 20 }} />
                            </IconButton>
                        </Tooltip>
                    </Box>
                    <Box sx={{ px: 2, pb: 1.5 }}>
                        {validationResult.issues?.errors?.length > 0 && (
                            <Box sx={{ mt: 1, pl: 1 }}>
                                {validationResult.issues.errors.map((err, i) => (
                                    <Box key={i} sx={{ display: "flex", alignItems: "flex-start", gap: 0.5, mb: 0.3 }}>
                                        <ErrorOutlineIcon sx={{ fontSize: 13, color: theme.palette.error.main, mt: 0.2, flexShrink: 0 }} />
                                        <Typography variant="caption" sx={{ color: theme.palette.error.main, lineHeight: 1.5 }}>
                                            {err}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        )}

                        {/* Warnings */}
                        {validationResult.issues?.warnings?.length > 0 && (
                            <Box sx={{ mt: 0.5, pl: 1 }}>
                                {validationResult.issues.warnings.map((w, i) => (
                                    <Box key={i} sx={{ display: "flex", alignItems: "flex-start", gap: 0.5, mb: 0.3 }}>
                                        <WarningAmberIcon sx={{ fontSize: 13, color: theme.palette.warning.main, mt: 0.2, flexShrink: 0 }} />
                                        <Typography variant="caption" sx={{ color: theme.palette.warning.main, lineHeight: 1.5 }}>
                                            {w}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        )}

                        {/* Fix tips — column checklist */}
                        {validationResult.how_to_fix?.length > 0 && (
                            <Box sx={{ mt: 1 }}>
                                {(() => {
                                    const errorText = [
                                        validationResult.message,
                                        ...(validationResult.issues?.errors || []),
                                        ...(validationResult.how_to_fix || []),
                                    ]
                                        .filter(Boolean)
                                        .join(" | ");

                                    const missingColumns = new Set();
                                    const missingOrder = [];
                                    const missingMatchRegex = /Required column '([^']+)' is missing/gi;
                                    let match;
                                    // eslint-disable-next-line no-cond-assign
                                    while ((match = missingMatchRegex.exec(errorText)) !== null) {
                                        const colName = match[1];
                                        if (!missingColumns.has(colName)) {
                                            missingColumns.add(colName);
                                            missingOrder.push(colName);
                                        }
                                    }

                                    // Keep only the primary missing column (the one shown in the main error message)
                                    if (missingOrder.length > 0) {
                                        const primary = missingOrder[0];
                                        missingColumns.clear();
                                        missingColumns.add(primary);
                                    }

                                    const requiredColumns = [
                                        {
                                            key: "Company",
                                            label: "Company",
                                            description: "Brand/company name",
                                        },
                                        {
                                            key: "Media",
                                            label: "Media",
                                            description: 'Must be "Print" or "Online"',
                                        },
                                        {
                                            key: "vScore",
                                            label: "vScore",
                                            description: "Visibility score (numeric, min 0)",
                                        },
                                        {
                                            key: "iScore",
                                            label: "iScore",
                                            description: "Image score (numeric)",
                                        },
                                        {
                                            key: "Tone",
                                            label: "Tone",
                                            description: 'Must be "Positive", "Neutral", or "Negative"',
                                        },
                                        {
                                            key: "publicationGroupName",
                                            label: "publicationGroupName",
                                            description: "Publication name",
                                        },
                                    ];

                                    return (
                                        <Box
                                            sx={{
                                                px: 0.75,
                                                py: 0.5,
                                                mb: 0.5,
                                                borderRadius: 1.5,
                                                border: "1px solid",
                                                borderColor: alpha(theme.palette.success.main, 0.5),
                                                bgcolor: "transparent",
                                                maxWidth: "100%",
                                                display: "inline-flex",
                                                flexDirection: "column",
                                                gap: 0.4,
                                            }}
                                        >
                                                {/* Row 1 & 2 share the same grid so icons align exactly above labels */}
                                                <Box
                                                    sx={{
                                                        display: "grid",
                                                        gridTemplateColumns: `repeat(${requiredColumns.length}, minmax(0, 1fr))`,
                                                        columnGap: 2,
                                                        rowGap: 0.25,
                                                        alignItems: "center",
                                                        justifyItems: "center",
                                                    }}
                                                >
                                                    {requiredColumns.map((col) => {
                                                        const isMissing = missingColumns.has(col.key);
                                                        const color = isMissing
                                                            ? theme.palette.error.main
                                                            : theme.palette.success.main;
                                                        const Icon = isMissing ? ErrorOutlineIcon : CheckCircleOutlineIcon;
                                                        return (
                                                            <Box key={`status-${col.key}`}>
                                                                <Icon sx={{ fontSize: 16, color }} />
                                                            </Box>
                                                        );
                                                    })}
                                                    {requiredColumns.map((col) => (
                                                        <Typography
                                                            key={`name-${col.key}`}
                                                            variant="caption"
                                                            sx={{
                                                                fontWeight: 600,
                                                                color: "text.secondary",
                                                                fontSize: "0.7rem",
                                                                whiteSpace: "nowrap",
                                                                textAlign: "center",
                                                            }}
                                                        >
                                                            {col.label}
                                                        </Typography>
                                                    ))}
                                                </Box>
                                        </Box>
                                    );
                                })()}
                            </Box>
                        )}

                        {/* Download Template CTA content moved inline with header row */}
                    </Box>
                </Box>
            )}

            {/* ── Generating Progress & Download ── */}
            {(isGenerating || generatedReport) && (
                <Box
                    component={Paper}
                    elevation={0}
                    sx={{
                        overflow: "hidden",
                        borderRadius: 3,
                        border: "1px solid",
                        borderColor: generatedReport && !isGenerating
                            ? alpha(theme.palette.success.main, 0.35)
                            : alpha(theme.palette.primary.main, 0.35),
                    }}
                >
                    {/* Color strip */}
                    <Box
                        sx={{
                            height: 3,
                            background: generatedReport && !isGenerating
                                ? theme.palette.success.main
                                : theme.palette.primary.main,
                        }}
                    />
                    <Box sx={{ px: 2, py: 1.5 }}>
                        {isGenerating && (
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                                    <Typography variant="body2" fontWeight={600} color="primary.main">
                                        ⚡ Generating your PowerPoint Report...
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                        {Math.round(progress)}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={progress}
                                    sx={{
                                        height: 6,
                                        borderRadius: 3,
                                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                        "& .MuiLinearProgress-bar": {
                                            borderRadius: 3,
                                            background: `var(--gradient-primary)`,
                                        },
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                                    Processing data & creating slides — this may take a minute...
                                </Typography>
                            </Box>
                        )}

                        {generatedReport && !isGenerating && (
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                    <CheckCircleOutlineIcon sx={{ color: theme.palette.success.main, fontSize: 22 }} />
                                    <Box>
                                        <Typography variant="body2" fontWeight={700} color="success.main">
                                            Report generated successfully!
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {generatedReport.name}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Button
                                    variant="contained"
                                    color="success"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleDownloadReport}
                                    sx={{
                                        borderRadius: 2,
                                        textTransform: "none",
                                        fontWeight: 700,
                                        px: 3,
                                        boxShadow: `0 3px 12px ${alpha(theme.palette.success.main, 0.3)}`,
                                        "&:hover": {
                                            transform: "translateY(-1px)",
                                            boxShadow: `0 5px 16px ${alpha(theme.palette.success.main, 0.4)}`,
                                        },
                                        transition: "all 0.2s ease",
                                    }}
                                >
                                    Download Report
                                </Button>
                            </Box>
                        )}
                    </Box>
                </Box>
            )}

            {/* ── History Section Toggle ── */}
            <Box
                component={Paper}
                elevation={0}
                sx={{
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: theme.palette.divider,
                    overflow: "hidden",
                    transition: "all 0.2s ease",
                }}
            >
                <Box
                    onClick={() => setShowHistory((prev) => !prev)}
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        px: 2,
                        py: 1.5,
                        cursor: "pointer",
                        userSelect: "none",
                        bgcolor: showHistory
                            ? alpha(theme.palette.primary.main, 0.06)
                            : theme.palette.background.paper,
                        "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                        },
                        transition: "background 0.2s ease",
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box
                            sx={{
                                width: 36,
                                height: 36,
                                borderRadius: 2,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: "primary.main",
                            }}
                        >
                            <HistoryIcon sx={{ fontSize: 20 }} />
                        </Box>
                        <Box>
                            <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                                Upload History
                            </Typography>
                            {data.length > 0 && (
                                <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
                                    {data.length} record{data.length !== 1 ? "s" : ""}
                                </Typography>
                            )}
                        </Box>
                    </Box>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                            px: 1.25,
                            py: 0.5,
                            borderRadius: 1.5,
                            bgcolor: "action.hover",
                            color: "text.secondary",
                            "&:hover": {
                                bgcolor: "action.selected",
                                color: "text.primary",
                            },
                            transition: "all 0.2s ease",
                        }}
                    >
                        <Typography variant="caption" fontWeight={600} sx={{ fontSize: "0.8125rem" }}>
                            {showHistory ? "Hide" : "Show"}
                        </Typography>
                        <KeyboardArrowDownIcon
                            sx={{
                                fontSize: 20,
                                transition: "transform 0.25s ease",
                                transform: showHistory ? "rotate(180deg)" : "rotate(0deg)",
                            }}
                        />
                    </Box>
                </Box>
                <Collapse in={showHistory} timeout={400}>
                    <Divider />
                    <ResearchAutomationGrid data={data} />
                </Collapse>
            </Box>
        </Stack>
    );
};

export default ResearchAutomation;
