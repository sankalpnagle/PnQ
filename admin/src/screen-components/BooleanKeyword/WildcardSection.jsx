import { useState } from "react";
import PropTypes from "prop-types";
import {
    Box,
    Typography,
    Chip,
    IconButton,
    TextField,
    Button,
    Tooltip,
    alpha,
    Collapse,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import GrainIcon from "@mui/icons-material/Grain";
import SaveIcon from "@mui/icons-material/Save";
import TranslateIcon from "@mui/icons-material/Translate";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { CircularProgress } from "@mui/material";
import { updateWildcards } from "../../api/keywordBoolean/keywordBoolean";
import { snack } from "../../@core/providers/SnackProvider";
import WildcardTranslateModal from "./WildcardTranslateModal";
import usePermissions from "../../hooks/usePermissions";
import * as XLSX from "xlsx";



const WildcardSection = ({ companyName, wildcards = [], setWildcards, companyId, fetchData, row, selectedFullClient, booleanId }) => {
    const [newWildcard, setNewWildcard] = useState("");
    const [expanded, setExpanded] = useState(true);
    const [saving, setSaving] = useState(false);
    const [translateOpen, setTranslateOpen] = useState(false);

    const { buttonsPermission } = usePermissions("BooleanKeyword");

    const handleExportWildcards = () => {
        if (!wildcards.length) {
            snack.error("No wildcards to export");
            return;
        }
        try {
            const exportData = wildcards.map((word, index) => ({
                "S.No": index + 1,
                Wildcard: word,
                Company: companyName || "N/A",
            }));
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(exportData);
            ws["!cols"] = [{ width: 8 }, { width: 40 }, { width: 30 }];
            XLSX.utils.book_append_sheet(wb, ws, "Wildcards");
            const filename = `wildcards-${companyName || "export"}-${new Date().toISOString().slice(0, 10)}.xlsx`;
            XLSX.writeFile(wb, filename);
            snack.success(`Exported ${wildcards.length} wildcards to ${filename}`);
        } catch (error) {
            console.error("Export error:", error);
            snack.error("Failed to export wildcards");
        }
    };

    const handleAdd = () => {
        const trimmed = newWildcard.trim();
        if (!trimmed) return;
        if (wildcards.includes(trimmed)) return;
        setWildcards((prev) => [...prev, trimmed]);
        setNewWildcard("");
    };

    const handleDelete = (word) => {
        setWildcards((prev) => prev.filter((w) => w !== word));
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAdd();
        }
    };

    const handleSaveWildcards = async () => {
        if (!companyId) {
            snack.error("Company ID not found");
            return;
        }
        try {
            setSaving(true);
            const response = await updateWildcards(companyId, wildcards, booleanId);
            if (response?.responseData?.statusCode === 1 || response?.processStatus?.statusCode === 1) {
                snack.success(response?.responseData?.message || response?.processStatus?.message || "Wildcards updated successfully");
                if (fetchData) fetchData();
            } else {
                snack.error(response?.responseData?.message || response?.processStatus?.message || "Failed to update wildcards");
            }
        } catch (error) {
            snack.error("Failed to update wildcards");
        } finally {
            setSaving(false);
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
                            ? alpha(theme.palette.warning.main, 0.06)
                            : alpha(theme.palette.warning.main, 0.04),
                    borderBottom: expanded
                        ? `1px solid ${alpha(theme.palette.divider, 0.15)}`
                        : "none",
                    transition: "background 0.2s",
                    "&:hover": {
                        background:
                            theme.palette.mode === "dark"
                                ? alpha(theme.palette.warning.main, 0.1)
                                : alpha(theme.palette.warning.main, 0.08),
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
                            background: alpha(theme.palette.warning.main, 0.12),
                        })}
                    >
                        <GrainIcon
                            sx={{ fontSize: "0.95rem", color: "warning.dark" }}
                        />
                    </Box>
                    <Typography
                        variant="h2"
                        sx={{ fontSize: "1em", fontWeight: 700, color: "text.primary" }}
                    >
                        Wildcards
                    </Typography>
                    <Chip
                        label={`${wildcards.length} items`}
                        size="small"
                        sx={{
                            height: 20,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            color: "warning.dark",
                            background: (t) => alpha(t.palette.warning.main, 0.1),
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
                    {/* Info banner */}
                    <Box
                        sx={(theme) => ({
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                            mb: 1.5,
                            px: 1.5,
                            py: 0.75,
                            borderRadius: "8px",
                            background:
                                theme.palette.mode === "dark"
                                    ? alpha(theme.palette.warning.main, 0.06)
                                    : alpha(theme.palette.warning.main, 0.05),
                            border: `1px solid ${alpha(theme.palette.warning.main, 0.15)}`,
                        })}
                    >
                        <WarningAmberIcon
                            sx={{ fontSize: "0.9rem", color: "warning.main" }}
                        />
                        <Typography
                            variant="caption"
                            sx={{ color: "text.secondary", fontSize: "0.72rem" }}
                        >
                            Wildcard keywords are used for broad matching. These terms will
                            match any variation containing the keyword (e.g., &quot;Tata&quot;
                            matches &quot;Tata Motors&quot;, &quot;Tata Steel&quot;, etc.)
                        </Typography>
                    </Box>

                    {/* Add new wildcard */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 1.5,
                        }}
                    >
                        <TextField
                            size="small"
                            placeholder="Type a wildcard keyword..."
                            value={newWildcard}
                            onChange={(e) => setNewWildcard(e.target.value)}
                            onKeyDown={handleKeyDown}
                            sx={{
                                flex: 1,
                                "& .MuiOutlinedInput-root": {
                                    fontSize: "0.85rem",
                                    borderRadius: "8px",
                                },
                            }}
                        />
                        <Tooltip title="Add wildcard" placement="top">
                            <span>
                                <Button
                                    size="small"
                                    variant="contained"
                                    onClick={handleAdd}
                                    disabled={!newWildcard.trim()}
                                    startIcon={
                                        <AddCircleOutlineIcon
                                            sx={{ fontSize: "1rem !important" }}
                                        />
                                    }
                                    sx={{
                                        textTransform: "none",
                                        fontSize: "0.8rem",
                                        fontWeight: 600,
                                        borderRadius: "8px",
                                        px: 2,
                                        py: 0.7,
                                        boxShadow: "none",
                                        "&:hover": { boxShadow: "none" },
                                    }}
                                >
                                    Add
                                </Button>
                            </span>
                        </Tooltip>
                        <Tooltip title="Save wildcards to server" placement="top">
                            <span>
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="success"
                                    onClick={handleSaveWildcards}
                                    disabled={saving}
                                    startIcon={
                                        saving ? (
                                            <CircularProgress size={14} color="inherit" />
                                        ) : (
                                            <SaveIcon sx={{ fontSize: "1rem !important" }} />
                                        )
                                    }
                                    sx={{
                                        textTransform: "none",
                                        fontSize: "0.8rem",
                                        fontWeight: 600,
                                        borderRadius: "8px",
                                        px: 2,
                                        py: 0.7,
                                        boxShadow: "none",
                                        "&:hover": { boxShadow: "none" },
                                    }}
                                >
                                    {saving ? "Saving..." : "Save"}
                                </Button>
                            </span>
                        </Tooltip>
                        <Tooltip title="Translate wildcards to other languages" placement="top">
                            <span>
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="info"
                                    onClick={() => setTranslateOpen(true)}
                                    disabled={wildcards.length === 0}
                                    startIcon={
                                        <TranslateIcon sx={{ fontSize: "1rem !important" }} />
                                    }
                                    sx={{
                                        textTransform: "none",
                                        fontSize: "0.8rem",
                                        fontWeight: 600,
                                        borderRadius: "8px",
                                        px: 2,
                                        py: 0.7,
                                        boxShadow: "none",
                                        "&:hover": { boxShadow: "none" },
                                    }}
                                >
                                    Translate
                                </Button>
                            </span>
                        </Tooltip>
                        {buttonsPermission?.export === "Yes" && (
                            <Tooltip title="Export wildcards to Excel" placement="top">
                                <span>
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="warning"
                                        onClick={handleExportWildcards}
                                        disabled={wildcards.length === 0}
                                        startIcon={
                                            <FileDownloadIcon sx={{ fontSize: "1rem !important" }} />
                                        }
                                        sx={{
                                            textTransform: "none",
                                            fontSize: "0.8rem",
                                            fontWeight: 600,
                                            borderRadius: "8px",
                                            px: 2,
                                            py: 0.7,
                                            boxShadow: "none",
                                            "&:hover": { boxShadow: "none" },
                                        }}
                                    >
                                        Export
                                    </Button>
                                </span>
                            </Tooltip>
                        )}
                    </Box>

                    {/* Wildcard chips */}
                    {wildcards.length > 0 ? (
                        <Box
                            sx={(theme) => ({
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 0.75,
                                p: 1.5,
                                borderRadius: "10px",
                                border: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
                                background:
                                    theme.palette.mode === "dark"
                                        ? alpha(theme.palette.background.default, 0.4)
                                        : alpha("#f8fafc", 0.8),
                                minHeight: 40,
                            })}
                        >
                            {wildcards.map((word) => (
                                <Chip
                                    key={word}
                                    label={word}
                                    size="small"
                                    variant="outlined"
                                    onDelete={() => handleDelete(word)}
                                    deleteIcon={
                                        <Tooltip title={`Remove "${word}"`} placement="top">
                                            <DeleteOutlineIcon
                                                sx={{ fontSize: "0.85rem !important" }}
                                            />
                                        </Tooltip>
                                    }
                                    sx={(theme) => ({
                                        fontWeight: 600,
                                        fontSize: "0.78rem",
                                        borderRadius: "6px",
                                        borderColor: alpha(theme.palette.warning.main, 0.3),
                                        color: "text.primary",
                                        background: alpha(theme.palette.warning.main, 0.06),
                                        transition: "all 0.2s",
                                        "&:hover": {
                                            background: alpha(theme.palette.warning.main, 0.12),
                                            borderColor: theme.palette.warning.main,
                                        },
                                        "& .MuiChip-deleteIcon": {
                                            color: alpha(theme.palette.warning.main, 0.5),
                                            "&:hover": {
                                                color: theme.palette.error.main,
                                            },
                                        },
                                    })}
                                />
                            ))}
                        </Box>
                    ) : (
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
                                No wildcards added yet. Type a keyword above and press Enter or
                                click Add.
                            </Typography>
                        </Box>
                    )}


                </Box>
            </Collapse>

            {/* Translate Modal */}
            <WildcardTranslateModal
                open={translateOpen}
                handleClose={() => setTranslateOpen(false)}
                wildcards={wildcards}
                setWildcards={setWildcards}
                row={row}
                selectedFullClient={selectedFullClient}
            />
        </Box>
    );
};

WildcardSection.propTypes = {
    companyName: PropTypes.string,
    wildcards: PropTypes.arrayOf(PropTypes.string),
    setWildcards: PropTypes.func,
    companyId: PropTypes.string,
    fetchData: PropTypes.func,
    row: PropTypes.object,
    selectedFullClient: PropTypes.object,
    booleanId: PropTypes.string,
};

export default WildcardSection;
