import PropTypes from "prop-types";
import { useCallback, useRef, useState, forwardRef, useImperativeHandle } from "react";
import {
    Box,
    Chip,
    Typography,
    useTheme,
    alpha,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import * as XLSX from "xlsx";
import { snack } from "../../../@core/providers/SnackProvider";

const ExcelUploadInput = forwardRef(({ setData, setFile }, ref) => {
    const inputRef = useRef(null);
    const [fileName, setFileName] = useState("");
    const [isDragOver, setIsDragOver] = useState(false);
    const [rowCount, setRowCount] = useState(0);
    const theme = useTheme();

    // Expose clearFile to parent via ref
    useImperativeHandle(ref, () => ({
        clearFile: () => {
            setFileName("");
            setRowCount(0);
            setData([]);
            if (setFile) setFile(null);
            if (inputRef.current) {
                inputRef.current.value = "";
            }
        },
    }));

    const processFile = useCallback(
        (file) => {
            if (!file) return;

            if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
                snack.error(
                    "Invalid file type. Only Excel files are allowed (.xlsx or .xls). Please upload a valid Excel file."
                );
                return;
            }

            setFileName(file.name);
            if (setFile) setFile(file);

            const reader = new FileReader();
            reader.onload = (evt) => {
                try {
                    const data = evt.target.result;
                    const workbook = XLSX.read(data, { type: "binary" });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];

                    if (!worksheet) {
                        snack.error(
                            "No worksheet found in this file. Please upload an Excel file that contains at least one sheet with data."
                        );
                        return;
                    }

                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

                    if (!jsonData.length) {
                        snack.warning(
                            "The uploaded file is empty or has no data rows. Please use an Excel file with at least one row of data."
                        );
                        setFileName("");
                        return;
                    }

                    const withIds = jsonData.map((row, index) => ({
                        id: index + 1,
                        ...row,
                    }));

                    setData(withIds);
                    setRowCount(withIds.length);
                    snack.success(`Loaded ${withIds.length} row(s) from "${firstSheetName}"`);
                } catch (error) {
                    snack.error(
                        "Could not read the file. It may be corrupted or in an unsupported format. Try downloading the template and using that format."
                    );
                    setFileName("");
                }
            };
            reader.readAsBinaryString(file);
        },
        [setData]
    );

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        processFile(file);
        // Reset the input value so selecting the same file again still triggers onChange
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback(
        (e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(false);
            const file = e.dataTransfer.files?.[0];
            processFile(file);
        },
        [processFile]
    );

    const handleClick = () => {
        inputRef.current?.click();
    };

    const primaryColor = theme.palette.primary.main;
    const isDark = theme.palette.mode === "dark";

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                style={{ display: "none" }}
            />
            <Box
                onClick={handleClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                sx={{
                    position: "relative",
                    minHeight: 200,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px dashed",
                    borderColor: isDragOver
                        ? primaryColor
                        : fileName
                            ? alpha(primaryColor, 0.5)
                            : alpha(theme.palette.divider, 0.8),
                    borderRadius: 2.5,
                    p: fileName ? 2 : 3,
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                    bgcolor: isDragOver
                        ? alpha(primaryColor, 0.06)
                        : fileName
                            ? alpha(primaryColor, 0.04)
                            : alpha(theme.palette.background.paper, isDark ? 0.4 : 0.6),
                    "&:hover": {
                        borderColor: fileName ? alpha(primaryColor, 0.6) : primaryColor,
                        bgcolor: fileName ? undefined : alpha(primaryColor, 0.04),
                        boxShadow: fileName ? undefined : `0 0 0 1px ${alpha(primaryColor, 0.12)}`,
                    },
                    ...(isDragOver && {
                        borderColor: primaryColor,
                        bgcolor: alpha(primaryColor, 0.08),
                        boxShadow: `0 0 0 2px ${alpha(primaryColor, 0.2)}`,
                    }),
                }}
            >
                {fileName ? (
                    <Box
                        sx={{
                            width: "100%",
                            maxWidth: 420,
                            mx: "auto",
                            display: "flex",
                            alignItems: "stretch",
                            gap: 1.5,
                            p: 1.5,
                            borderRadius: 2,
                            bgcolor: alpha(theme.palette.background.paper, 0.8),
                            border: "1px solid",
                            borderColor: alpha(theme.palette.success.main, 0.25),
                            boxShadow: `0 1px 3px ${alpha(theme.palette.common.black, 0.06)}`,
                        }}
                    >
                        <Box
                            sx={{
                                width: 48,
                                height: 48,
                                borderRadius: 2,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                bgcolor: alpha(theme.palette.success.main, 0.12),
                                color: "success.main",
                                flexShrink: 0,
                            }}
                        >
                            <CheckCircleIcon sx={{ fontSize: 26 }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 0.5 }}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                                <DescriptionIcon sx={{ fontSize: 18, color: "text.secondary", opacity: 0.9 }} />
                                <Typography
                                    variant="body1"
                                    fontWeight={600}
                                    noWrap
                                    title={fileName}
                                    sx={{
                                        color: "text.primary",
                                        lineHeight: 1.3,
                                        fontFamily: "monospace",
                                        fontSize: "0.9375rem",
                                    }}
                                >
                                    {fileName}
                                </Typography>
                            </Box>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                                <Chip
                                    label={`${rowCount} row${rowCount !== 1 ? "s" : ""} loaded`}
                                    size="small"
                                    sx={{
                                        height: 22,
                                        fontWeight: 600,
                                        fontSize: "0.75rem",
                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                        color: "primary.main",
                                        border: "1px solid",
                                        borderColor: alpha(theme.palette.primary.main, 0.2),
                                        "& .MuiChip-label": { px: 1.25 },
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                                    Ready for validation
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                ) : (
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5, py: 1 }}>
                        <Box
                            sx={{
                                width: 64,
                                height: 64,
                                borderRadius: "50%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                bgcolor: alpha(primaryColor, 0.1),
                                transition: "all 0.25s ease",
                                ...(isDragOver && {
                                    bgcolor: alpha(primaryColor, 0.18),
                                    transform: "scale(1.08)",
                                }),
                            }}
                        >
                            {isDragOver ? (
                                <InsertDriveFileIcon sx={{ fontSize: 32, color: primaryColor }} />
                            ) : (
                                <CloudUploadIcon sx={{ fontSize: 32, color: primaryColor }} />
                            )}
                        </Box>
                        <Box sx={{ textAlign: "center" }}>
                            <Typography
                                variant="body1"
                                fontWeight={600}
                                sx={{
                                    color: "text.primary",
                                    letterSpacing: "0.01em",
                                }}
                            >
                                {isDragOver ? "Drop your file here" : "Drag & drop Excel file"}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mt: 0.5 }}>
                                or{" "}
                                <Box
                                    component="span"
                                    sx={{
                                        color: primaryColor,
                                        fontWeight: 600,
                                        textDecoration: "underline",
                                        textUnderlineOffset: "2px",
                                        cursor: "pointer",
                                    }}
                                >
                                    browse
                                </Box>{" "}
                                to upload · .xlsx, .xls
                            </Typography>
                        </Box>
                    </Box>
                )}
            </Box>
        </>
    );
});

ExcelUploadInput.displayName = "ExcelUploadInput";

ExcelUploadInput.propTypes = {
    setData: PropTypes.func.isRequired,
    setFile: PropTypes.func,
};

export default ExcelUploadInput;
