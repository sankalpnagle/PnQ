import React from "react";
import {
    Card,
    Box,
    Typography,
    IconButton,
    Tooltip,
    Checkbox,
    alpha,
    Stack,
    Divider,
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    ContentCopy as CopyIcon,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import { motion } from "motion/react";

const EmailCard = ({
    email,
    isSelected = false,
    onSelect = () => { },
    onEdit = () => { },
    onDelete = () => { },
    canEdit = true,
    canDelete = true,
    showCheckbox = false,
}) => {
    const handleCopy = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(email.email);
        toast.success("Copied!", { duration: 2000, icon: "📋" });
    };

    const handleCardClick = () => {
        if (showCheckbox) {
            onSelect(!isSelected);
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        >
            <Card
                onClick={handleCardClick}
                component={motion.div}
                whileHover={{ y: -4, boxShadow: "0 12px 24px rgba(0,0,0,0.08)" }}
                sx={{
                    borderRadius: "16px",
                    position: "relative",
                    overflow: "hidden",
                    border: "1.5px solid",
                    borderColor: isSelected
                        ? "primary.main"
                        : (theme) => alpha(theme.palette.divider, 0.5),
                    backgroundColor: "background.paper",
                    boxShadow: isSelected
                        ? "0 4px 16px rgba(0,0,0,0.08)"
                        : "0 1px 3px rgba(0,0,0,0.02)",
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                    cursor: showCheckbox ? "pointer" : "default",
                    "&::before": isSelected ? {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "3px",
                        background: "linear-gradient(90deg, var(--primary-color), #42a5f5)",
                    } : {},
                }}
            >
                <Box sx={{ p: 2.5 }}>
                    {/* Header */}
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                        {showCheckbox && (
                            <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                            >
                                <Checkbox
                                    checked={isSelected}
                                    onChange={(e) => {
                                        e.stopPropagation();
                                        onSelect(e.target.checked);
                                    }}
                                    size="small"
                                    sx={{
                                        p: 0,
                                        color: (theme) => alpha(theme.palette.text.secondary, 0.3),
                                        "&.Mui-checked": {
                                            color: "primary.main",
                                        },
                                    }}
                                />
                            </motion.div>
                        )}

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    fontSize: "0.7rem",
                                    fontWeight: 600,
                                    letterSpacing: "0.5px",
                                    textTransform: "uppercase",
                                }}
                            >
                                ID {email.id}
                            </Typography>
                        </Box>

                        {!showCheckbox && (
                            <Stack direction="row" spacing={0.5}>
                                <Tooltip title="Edit" arrow placement="top">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(email);
                                        }}
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            color: "text.secondary",
                                            "&:hover": {
                                                color: "info.main",
                                                bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
                                            },
                                        }}
                                    >
                                        <EditIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete" arrow placement="top">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(email.id);
                                        }}
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            color: "text.secondary",
                                            "&:hover": {
                                                color: "error.main",
                                                bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
                                            },
                                        }}
                                    >
                                        <DeleteIcon sx={{ fontSize: 16 }} />
                                    </IconButton>
                                </Tooltip>
                            </Stack>
                        )}
                    </Stack>

                    {/* Email Display */}
                    <Tooltip title="Click to copy" arrow placement="bottom">
                        <Box
                            onClick={handleCopy}
                            component={motion.div}
                            whileTap={{ scale: 0.98 }}
                            sx={{
                                p: 1.5,
                                borderRadius: "10px",
                                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                                border: "1px solid",
                                borderColor: (theme) => alpha(theme.palette.primary.main, 0.08),
                                cursor: "pointer",
                                transition: "all 0.2s",
                                position: "relative",
                                "&:hover": {
                                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                                    borderColor: (theme) => alpha(theme.palette.primary.main, 0.2),
                                    "& .copy-icon": {
                                        opacity: 1,
                                    }
                                },
                            }}
                        >
                            <Stack direction="row" alignItems="center" spacing={1}>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontFamily: "'JetBrains Mono', monospace",
                                        fontWeight: 500,
                                        color: "text.primary",
                                        fontSize: "0.875rem",
                                        flex: 1,
                                        wordBreak: "break-all",
                                        lineHeight: 1.5,
                                    }}
                                >
                                    {email.email}
                                </Typography>
                                <CopyIcon
                                    className="copy-icon"
                                    sx={{
                                        fontSize: 14,
                                        color: "primary.main",
                                        opacity: 0.5,
                                        transition: "opacity 0.2s",
                                        flexShrink: 0,
                                    }}
                                />
                            </Stack>
                        </Box>
                    </Tooltip>

                    {/* Actions when in select mode */}
                    {showCheckbox && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <Divider sx={{ my: 1.5 }} />
                            <Stack direction="row" spacing={1}>
                                <Tooltip title="Edit">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(email);
                                        }}
                                        sx={{
                                            fontSize: "0.75rem",
                                            px: 1.5,
                                            py: 0.5,
                                            borderRadius: "8px",
                                            color: "info.main",
                                            bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
                                            "&:hover": {
                                                bgcolor: (theme) => alpha(theme.palette.info.main, 0.15),
                                            },
                                        }}
                                    >
                                        <EditIcon sx={{ fontSize: 14, mr: 0.5 }} />
                                        <Typography variant="caption" fontWeight={600}>Edit</Typography>
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(email.id);
                                        }}
                                        sx={{
                                            fontSize: "0.75rem",
                                            px: 1.5,
                                            py: 0.5,
                                            borderRadius: "8px",
                                            color: "error.main",
                                            bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
                                            "&:hover": {
                                                bgcolor: (theme) => alpha(theme.palette.error.main, 0.15),
                                            },
                                        }}
                                    >
                                        <DeleteIcon sx={{ fontSize: 14, mr: 0.5 }} />
                                        <Typography variant="caption" fontWeight={600}>Delete</Typography>
                                    </IconButton>
                                </Tooltip>
                            </Stack>
                        </motion.div>
                    )}
                </Box>

                {/* Selection Overlay */}
                {isSelected && (
                    <Box
                        component={motion.div}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        sx={{
                            position: "absolute",
                            inset: 0,
                            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                            pointerEvents: "none",
                        }}
                    />
                )}
            </Card>
        </motion.div>
    );
};

export default EmailCard;
