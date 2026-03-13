import { useState } from "react";
import PropTypes from "prop-types";
import {
    Box,
    Typography,
    Chip,
    IconButton,
    Tooltip,
    alpha,
    Collapse,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Avatar,
    Divider,
    Button,
    CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import HistoryIcon from "@mui/icons-material/History";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DataObjectIcon from "@mui/icons-material/DataObject";
import RestoreIcon from "@mui/icons-material/Restore";
import { format } from "date-fns";
import axiosInstance from "../../../axiosConfig";
import { snack } from "../../@core/providers/SnackProvider";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import usePermissions from "../../hooks/usePermissions";

const formatDate = (dateStr) => {
    try {
        return format(new Date(dateStr), "dd MMM yyyy, hh:mm a");
    } catch {
        return dateStr;
    }
};

// ─── Read-only dynamic value renderer ────────────────────────────────
const DynamicValue = ({ value, depth = 0 }) => {
    if (value === null || value === undefined) {
        return (
            <Typography variant="caption" sx={{ color: "text.disabled", fontStyle: "italic" }}>
                null
            </Typography>
        );
    }

    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return (
            <Typography
                variant="caption"
                sx={{
                    color: typeof value === "boolean" ? "info.main" : "text.primary",
                    fontWeight: 500,
                    fontSize: "0.78rem",
                    wordBreak: "break-word",
                }}
            >
                {String(value)}
            </Typography>
        );
    }

    if (Array.isArray(value)) {
        if (value.length === 0) {
            return (
                <Chip
                    label="Empty"
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: "0.68rem", height: 20, color: "text.disabled", borderStyle: "dashed" }}
                />
            );
        }

        // Array of primitives → show as chips
        if (typeof value[0] !== "object") {
            return (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {value.map((item, i) => (
                        <Chip
                            key={i}
                            label={String(item)}
                            size="small"
                            variant="outlined"
                            sx={(theme) => ({
                                fontSize: "0.72rem",
                                fontWeight: 500,
                                height: 22,
                                borderRadius: "5px",
                                borderColor: alpha(theme.palette.primary.main, 0.25),
                                color: "text.primary",
                                background: alpha(theme.palette.primary.main, 0.04),
                            })}
                        />
                    ))}
                </Box>
            );
        }

        // Array of objects → render each as a nested block
        return (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                {value.map((item, i) => (
                    <Box
                        key={i}
                        sx={(theme) => ({
                            p: 1,
                            borderRadius: "6px",
                            border: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
                            background: alpha(theme.palette.background.default, 0.3),
                        })}
                    >
                        <DynamicValue value={item} depth={depth + 1} />
                    </Box>
                ))}
            </Box>
        );
    }

    // Object → render key-value pairs
    if (typeof value === "object") {
        const entries = Object.entries(value);
        return (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                {entries.map(([key, val]) => (
                    <Box key={key} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                        <Typography
                            variant="caption"
                            sx={{
                                color: "text.secondary",
                                fontWeight: 600,
                                fontSize: "0.72rem",
                                minWidth: 80,
                                pt: 0.2,
                                textTransform: "capitalize",
                            }}
                        >
                            {key.replace(/([A-Z])/g, " $1").trim()}:
                        </Typography>
                        <Box sx={{ flex: 1 }}>
                            <DynamicValue value={val} depth={depth + 1} />
                        </Box>
                    </Box>
                ))}
            </Box>
        );
    }

    return null;
};

DynamicValue.propTypes = {
    value: PropTypes.any,
    depth: PropTypes.number,
};

// ─── Main History Section ────────────────────────────────────────────
const HistorySection = ({ companyName, versions = [], companyId, fetchData }) => {
    const [expanded, setExpanded] = useState(true);
    const [expandedVersion, setExpandedVersion] = useState(null);
    const [retrievingVersion, setRetrievingVersion] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingVersion, setPendingVersion] = useState(null);

    const { buttonsPermission } = usePermissions("BooleanKeyword");

    const handleVersionToggle = (versionId) => {
        setExpandedVersion((prev) => (prev === versionId ? null : versionId));
    };

    // Send companyId + versionId to /rollbackBoolean
    const handleRetrieveVersion = async (version) => {
        if (!companyId) {
            snack.error("Company ID not found");
            return;
        }
        try {
            setRetrievingVersion(version.versionId);
            const response = await axiosInstance.post("/rollbackBoolean", {
                companyId,
                versionId: version.versionId,
            });
            if (response.data?.processStatus?.statusCode === 1) {
                snack.success(response.data?.processStatus?.message || "Version retrieved successfully");
                if (fetchData) fetchData();
            } else {
                snack.error(response.data?.processStatus?.message || "Failed to retrieve version");
            }
        } catch (error) {
            snack.error("Failed to retrieve version");
        } finally {
            setRetrievingVersion(null);
        }
    };

    // Open confirm dialog when Retrieve is clicked
    const handleRetrieveClick = (version) => {
        setPendingVersion(version);
        setConfirmOpen(true);
    };

    // Called after password verification succeeds
    const handleConfirmedRetrieve = async () => {
        setConfirmOpen(false);
        if (pendingVersion) {
            await handleRetrieveVersion(pendingVersion);
            setPendingVersion(null);
        }
    };

    return (
        <Box
            sx={(theme) => ({
                border: `1px solid ${theme.palette.divider}`,
                mt: 1,
                p: 0,
                width: "100%",
                maxWidth: "100%",
                boxSizing: "border-box",
                borderRadius: "4px",
                overflow: "hidden",
            })}
        >
            {/* ── Header ──────────────────────────────────────── */}
            <Box
                onClick={() => setExpanded((v) => !v)}
                sx={(theme) => ({
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: 1.5,
                    py: 1,
                    cursor: "pointer",
                    userSelect: "none",
                    background:
                        theme.palette.mode === "dark"
                            ? alpha(theme.palette.info.main, 0.06)
                            : alpha(theme.palette.info.main, 0.04),
                    borderBottom: expanded
                        ? `1px solid ${alpha(theme.palette.divider, 0.15)}`
                        : "none",
                    transition: "background 0.2s",
                    "&:hover": {
                        background:
                            theme.palette.mode === "dark"
                                ? alpha(theme.palette.info.main, 0.1)
                                : alpha(theme.palette.info.main, 0.08),
                    },
                })}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                        sx={(theme) => ({
                            width: 28,
                            height: 28,
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: alpha(theme.palette.info.main, 0.12),
                        })}
                    >
                        <HistoryIcon sx={{ fontSize: "0.95rem", color: "info.main" }} />
                    </Box>
                    <Typography
                        variant="h2"
                        sx={{ fontSize: "1em", fontWeight: 700, color: "text.primary" }}
                    >
                        Version History
                    </Typography>
                    <Chip
                        label={`${versions.length} versions`}
                        size="small"
                        sx={{
                            height: 20,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            color: "info.dark",
                            background: (t) => alpha(t.palette.info.main, 0.1),
                        }}
                    />
                    {companyName && (
                        <Typography
                            variant="caption"
                            sx={{ color: "text.disabled", ml: 0.5 }}
                        >
                            — {companyName}
                        </Typography>
                    )}
                </Box>
                <IconButton size="small">
                    {expanded ? (
                        <ExpandLessIcon fontSize="small" />
                    ) : (
                        <ExpandMoreIcon fontSize="small" />
                    )}
                </IconButton>
            </Box>

            {/* ── Content ─────────────────────────────────────── */}
            <Collapse in={expanded} timeout={250}>
                <Box sx={{ p: 1.5 }}>
                    {versions.length === 0 ? (
                        <Box
                            sx={(theme) => ({
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                p: 3,
                                borderRadius: "10px",
                                border: `1px dashed ${alpha(theme.palette.divider, 0.3)}`,
                                background: alpha(theme.palette.background.default, 0.3),
                            })}
                        >
                            <Typography
                                variant="body2"
                                sx={{ color: "text.disabled", fontSize: "0.82rem" }}
                            >
                                No version history available.
                            </Typography>
                        </Box>
                    ) : (
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                            {versions.map((version, index) => {
                                const isExpanded = expandedVersion === version.versionId;
                                const isLatest = index === 0;
                                const snapshotEntries = Object.entries(version.snapshot || {});

                                return (
                                    <Accordion
                                        key={version.versionId}
                                        expanded={isExpanded}
                                        onChange={() => handleVersionToggle(version.versionId)}
                                        disableGutters
                                        elevation={0}
                                        sx={(theme) => ({
                                            borderRadius: "8px !important",
                                            border: `1px solid ${alpha(
                                                isLatest
                                                    ? theme.palette.success.main
                                                    : theme.palette.divider,
                                                isLatest ? 0.25 : 0.15
                                            )}`,
                                            overflow: "hidden",
                                            "&:before": { display: "none" },
                                            background: isExpanded
                                                ? theme.palette.mode === "dark"
                                                    ? alpha(theme.palette.background.paper, 0.6)
                                                    : "#fff"
                                                : "transparent",
                                            transition: "all 0.2s",
                                        })}
                                    >
                                        <AccordionSummary
                                            expandIcon={<ExpandMoreIcon sx={{ fontSize: "1.1rem" }} />}
                                            sx={(theme) => ({
                                                minHeight: 44,
                                                px: 1.5,
                                                "&.Mui-expanded": { minHeight: 44 },
                                                "& .MuiAccordionSummary-content": {
                                                    my: 0.5,
                                                    alignItems: "center",
                                                    gap: 1,
                                                },
                                                "&:hover": {
                                                    background: alpha(theme.palette.info.main, 0.04),
                                                },
                                            })}
                                        >
                                            {/* Version badge */}
                                            <Chip
                                                label={version.versionId.toUpperCase()}
                                                size="small"
                                                color={isLatest ? "success" : "default"}
                                                variant={isLatest ? "filled" : "outlined"}
                                                sx={{
                                                    fontWeight: 700,
                                                    fontSize: "0.68rem",
                                                    height: 22,
                                                    borderRadius: "5px",
                                                    minWidth: 40,
                                                }}
                                            />

                                            {isLatest && (
                                                <Chip
                                                    label="LATEST"
                                                    size="small"
                                                    color="success"
                                                    variant="outlined"
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: "0.6rem",
                                                        height: 18,
                                                        borderRadius: "4px",
                                                    }}
                                                />
                                            )}

                                            {/* Creator info */}
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 0.5,
                                                    ml: "auto",
                                                    mr: 1,
                                                }}
                                            >
                                                <Avatar
                                                    sx={{
                                                        width: 20,
                                                        height: 20,
                                                        fontSize: "0.6rem",
                                                        bgcolor: (t) =>
                                                            alpha(t.palette.primary.main, 0.15),
                                                        color: "primary.main",
                                                    }}
                                                >
                                                    <PersonOutlineIcon sx={{ fontSize: "0.8rem" }} />
                                                </Avatar>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        fontWeight: 600,
                                                        fontSize: "0.72rem",
                                                        color: "text.secondary",
                                                    }}
                                                >
                                                    {version.created?.name || "Unknown"}
                                                </Typography>
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 0.3,
                                                        ml: 1,
                                                    }}
                                                >
                                                    <AccessTimeIcon
                                                        sx={{
                                                            fontSize: "0.75rem",
                                                            color: "text.disabled",
                                                        }}
                                                    />
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontSize: "0.68rem",
                                                            color: "text.disabled",
                                                        }}
                                                    >
                                                        {version.created?.on
                                                            ? formatDate(version.created.on)
                                                            : "—"}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            {/* Keyword count */}
                                            {version.lengthAtVersion != null && (
                                                <Tooltip title="Keywords at this version" placement="top">
                                                    <Chip
                                                        label={`${version.lengthAtVersion} kw`}
                                                        size="small"
                                                        variant="outlined"
                                                        sx={{
                                                            fontSize: "0.65rem",
                                                            fontWeight: 600,
                                                            height: 18,
                                                            borderRadius: "4px",
                                                            color: "text.secondary",
                                                        }}
                                                    />
                                                </Tooltip>
                                            )}
                                        </AccordionSummary>

                                        <AccordionDetails sx={{ px: 1.5, pt: 0, pb: 1.5 }}>
                                            <Divider sx={{ mb: 1 }} />

                                            {/* Read-only snapshot rendering */}
                                            {snapshotEntries.length === 0 ? (
                                                <Typography
                                                    variant="caption"
                                                    sx={{ color: "text.disabled" }}
                                                >
                                                    No snapshot data
                                                </Typography>
                                            ) : (
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        gap: 1.5,
                                                    }}
                                                >
                                                    {snapshotEntries.map(([key, val]) => (
                                                        <Box key={key}>
                                                            <Box
                                                                sx={{
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    gap: 0.5,
                                                                    mb: 0.75,
                                                                }}
                                                            >
                                                                <DataObjectIcon
                                                                    sx={{
                                                                        fontSize: "0.85rem",
                                                                        color: "primary.main",
                                                                    }}
                                                                />
                                                                <Typography
                                                                    variant="caption"
                                                                    sx={{
                                                                        fontWeight: 700,
                                                                        fontSize: "0.75rem",
                                                                        color: "primary.main",
                                                                        textTransform: "capitalize",
                                                                    }}
                                                                >
                                                                    {key
                                                                        .replace(/([A-Z])/g, " $1")
                                                                        .trim()}
                                                                </Typography>
                                                                {Array.isArray(val) && (
                                                                    <Chip
                                                                        label={val.length}
                                                                        size="small"
                                                                        sx={{
                                                                            height: 16,
                                                                            fontSize: "0.6rem",
                                                                            fontWeight: 700,
                                                                            ml: 0.5,
                                                                        }}
                                                                    />
                                                                )}
                                                            </Box>
                                                            <Box
                                                                sx={(theme) => ({
                                                                    pl: 1.5,
                                                                    borderLeft: `2px solid ${alpha(
                                                                        theme.palette.primary.main,
                                                                        0.15
                                                                    )}`,
                                                                })}
                                                            >
                                                                <DynamicValue value={val} />
                                                            </Box>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            )}

                                            {/* Retrieve button */}
                                            {buttonsPermission?.retrieve === "Yes" && (
                                                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1.5 }}>
                                                    <Tooltip title={`Rollback to ${version.versionId}`} placement="top">
                                                        <span>
                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                color="primary"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleRetrieveClick(version);
                                                                }}
                                                                disabled={retrievingVersion === version.versionId}
                                                                startIcon={
                                                                    retrievingVersion === version.versionId ? (
                                                                        <CircularProgress size={14} color="inherit" />
                                                                    ) : (
                                                                        <RestoreIcon sx={{ fontSize: "0.9rem !important" }} />
                                                                    )
                                                                }
                                                                sx={{
                                                                    textTransform: "none",
                                                                    fontSize: "0.75rem",
                                                                    fontWeight: 600,
                                                                    borderRadius: "6px",
                                                                    px: 1.5,
                                                                    py: 0.4,
                                                                    boxShadow: "none",
                                                                    "&:hover": { boxShadow: "none" },
                                                                }}
                                                            >
                                                                {retrievingVersion === version.versionId ? "Retrieving..." : "Retrieve"}
                                                            </Button>
                                                        </span>
                                                    </Tooltip>
                                                </Box>
                                            )}
                                        </AccordionDetails>
                                    </Accordion>
                                );
                            })}
                        </Box>
                    )}
                </Box>
            </Collapse>

            {/* Confirm + Password dialog */}
            <DeleteConfirmationDialog
                open={confirmOpen}
                onClose={() => {
                    setConfirmOpen(false);
                    setPendingVersion(null);
                }}
                onDelete={handleConfirmedRetrieve}
            />
        </Box>
    );
};

HistorySection.propTypes = {
    companyName: PropTypes.string,
    versions: PropTypes.array,
    companyId: PropTypes.string,
    fetchData: PropTypes.func,
};

export default HistorySection;
