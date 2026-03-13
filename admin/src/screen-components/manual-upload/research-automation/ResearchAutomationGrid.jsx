import PropTypes from "prop-types";
import { Box, IconButton, Paper, Tooltip, Typography, alpha, useTheme } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import FolderIcon from "@mui/icons-material/Folder";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import BusinessIcon from "@mui/icons-material/Business";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { snack } from "../../../@core/providers/SnackProvider";

const ResearchAutomationGrid = ({ data = [] }) => {
    const theme = useTheme();

    const handleDownload = (row) => {
        snack.info("Download API is not ready yet. Coming soon!");
    };

    const columns = [
        {
            field: "clientName",
            headerName: "Client Name",
            flex: 1.2,
            minWidth: 180,
            renderCell: (params) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 1.5,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            flexShrink: 0,
                        }}
                    >
                        <BusinessIcon
                            sx={{ fontSize: 18, color: theme.palette.primary.main }}
                        />
                    </Box>
                    <Typography variant="body2" fontWeight={500} noWrap sx={{ color: "text.primary" }}>
                        {params.value || "—"}
                    </Typography>
                </Box>
            ),
        },
        {
            field: "date",
            headerName: "Date",
            flex: 0.8,
            minWidth: 140,
            renderCell: (params) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CalendarTodayIcon
                        sx={{ fontSize: 16, color: "text.secondary", opacity: 0.8 }}
                    />
                    <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 500 }}>
                        {params.value || "—"}
                    </Typography>
                </Box>
            ),
        },
        {
            field: "fileName",
            headerName: "File Name",
            flex: 1.5,
            minWidth: 220,
            renderCell: (params) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                    <FolderIcon
                        sx={{
                            fontSize: 18,
                            color: theme.palette.primary.main,
                            opacity: 0.7,
                        }}
                    />
                    <Typography
                        variant="body2"
                        noWrap
                        title={params.value}
                        sx={{
                            fontWeight: 500,
                            color: "text.primary",
                        }}
                    >
                        {params.value || "—"}
                    </Typography>
                </Box>
            ),
        },
        {
            field: "download",
            headerName: "Download",
            width: 100,
            align: "center",
            headerAlign: "center",
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Tooltip title="Download file" arrow placement="left">
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(params.row);
                        }}
                        sx={{
                            color: "primary.main",
                            borderRadius: 1.5,
                            width: 36,
                            height: 36,
                            "&:hover": {
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                            },
                        }}
                    >
                        <DownloadIcon sx={{ fontSize: 20 }} />
                    </IconButton>
                </Tooltip>
            ),
        },
    ];

    return (
        <Box sx={{ height: "68vh", width: "100%" }}>
            {data.length > 0 ? (
                <Paper
                    elevation={0}
                    sx={{
                        height: "100%",
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <BaseDataGrid
                        rows={data}
                        columns={columns}
                        slots={{ toolbar: BaseToolbar }}
                        density="comfortable"
                        getRowId={(row) => row.id}
                        exportFilename="research-automation"
                        sx={{
                            border: "none",
                            boxShadow: "none",
                            "& .MuiDataGrid-cell": {
                                py: 1.5,
                            },
                            "& .MuiDataGrid-row": {
                                "&:hover": {
                                    boxShadow: "none",
                                    transform: "none",
                                },
                            },
                        }}
                    />
                </Paper>
            ) : (
                /* ── Empty state  ── */
                <Paper
                    elevation={0}
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        height: "100%",
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.background.paper, 0.6),
                        gap: 1.5,
                    }}
                >
                    <Box
                        sx={{
                            width: 72,
                            height: 72,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: alpha(theme.palette.primary.main, 0.08),
                        }}
                    >
                        <FolderIcon
                            sx={{
                                fontSize: 36,
                                color: alpha(theme.palette.primary.main, 0.45),
                            }}
                        />
                    </Box>
                    <Typography
                        variant="body1"
                        fontWeight={600}
                        sx={{ color: "text.secondary" }}
                    >
                        No Data Yet
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{
                            color: "text.secondary",
                            opacity: 0.7,
                            maxWidth: 280,
                            textAlign: "center",
                        }}
                    >
                        Upload an Excel file above to see the research data populated here.
                    </Typography>
                </Paper>
            )}
        </Box>
    );
};

ResearchAutomationGrid.propTypes = {
    data: PropTypes.array,
};

export default ResearchAutomationGrid;
