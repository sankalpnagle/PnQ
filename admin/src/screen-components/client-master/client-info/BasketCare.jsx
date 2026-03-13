import { useState, useEffect } from "react";
import {
    Box,
    Typography,
    alpha,
    Grid,
    TextField,
    Fade,
} from "@mui/material";
import ShoppingBasketOutlinedIcon from "@mui/icons-material/ShoppingBasketOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PropTypes from "prop-types";

// ── Tab config ──
const tabs = [
    {
        key: "primary",
        label: "Primary",
        icon: <PersonOutlineIcon />,
        color: "#6366f1",
        gradient: "linear-gradient(135deg, #6366f1 0%, #818cf8 100%)",
    },
    {
        key: "alternative",
        label: "Alternative",
        icon: <SwapHorizIcon />,
        color: "#f59e0b",
        gradient: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
    },
    {
        key: "finance",
        label: "Finance",
        icon: <AccountBalanceOutlinedIcon />,
        color: "#10b981",
        gradient: "linear-gradient(135deg, #10b981 0%, #34d399 100%)",
    },
];

// ── Default empty data ──
const EMPTY_TAB = {
    name: "",
    contact: "",
    altContact: "",
    email: "",
};

// ── Field definitions (keys match API) ──
const fields = [
    { key: "name", label: "Name", sm: 6 },
    { key: "contact", label: "Phone No. (Primary)", sm: 6 },
    { key: "altContact", label: "Phone No. (Secondary)", sm: 6 },
    { key: "email", label: "Email", sm: 6 },
];

const BasketCare = ({ data, onChange }) => {
    const [activeTab, setActiveTab] = useState("primary");
    const [formData, setFormData] = useState({
        primary: { ...EMPTY_TAB },
        alternative: { ...EMPTY_TAB },
        finance: { ...EMPTY_TAB },
    });

    // Sync API data into local state when it arrives
    useEffect(() => {
        if (data) {
            setFormData({
                primary: { ...EMPTY_TAB, ...data.primary },
                alternative: { ...EMPTY_TAB, ...data.alternative },
                finance: { ...EMPTY_TAB, ...data.finance },
            });
        }
    }, [data]);

    const handleFieldChange = (tabKey, fieldKey, value) => {
        const updated = {
            ...formData,
            [tabKey]: {
                ...formData[tabKey],
                [fieldKey]: value,
            },
        };
        setFormData(updated);
        onChange?.(updated);
    };

    const activeTabConfig = tabs.find((t) => t.key === activeTab);
    const currentData = formData[activeTab] || {};

    return (
        <Box
            sx={(theme) => ({
                p: 1.5,
                borderRadius: "8px",
                border: "1px solid",
                borderColor: alpha(theme.palette.divider, 0.1),
                background:
                    theme.palette.mode === "dark"
                        ? alpha(theme.palette.background.default, 0.3)
                        : alpha("#f8fafc", 0.6),
                display: "flex",
                flexDirection: "column",
                height: "100%",
            })}
        >
            {/* ── Section Header ── */}
            <Box
                sx={(theme) => ({
                    display: "flex",
                    alignItems: "center",
                    gap: 0.75,
                    mb: 1.5,
                    pb: 0.5,
                    borderBottom: "2px solid",
                    borderImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light}, transparent) 1`,
                })}
            >
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 22,
                        height: 22,
                        borderRadius: "6px",
                        background: "var(--gradient-primary)",
                        color: "#fff",
                        flexShrink: 0,
                        "& svg": { color: "#fff !important", fontSize: "inherit" },
                    }}
                >
                    <ShoppingBasketOutlinedIcon />
                </Box>
                <Typography
                    variant="subtitle2"
                    sx={{
                        fontWeight: 700,
                        fontSize: "0.8rem",
                        letterSpacing: "0.3px",
                        color: "primary.main",
                    }}
                >
                    Basket Care
                </Typography>
            </Box>

            {/* ── Tab Bar ── */}
            <Box
                sx={(theme) => ({
                    display: "flex",
                    alignItems: "center",
                    borderBottom: "1px solid",
                    borderColor: alpha(theme.palette.divider, 0.1),
                    mb: 1.5,
                })}
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <Box
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            sx={(theme) => ({
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                px: 1.2,
                                py: 0.7,
                                cursor: "pointer",
                                borderRadius: "6px 6px 0 0",
                                position: "relative",
                                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                                userSelect: "none",
                                ...(isActive
                                    ? {
                                        "&::after": {
                                            content: '""',
                                            position: "absolute",
                                            bottom: 0,
                                            left: 0,
                                            right: 0,
                                            height: "2.5px",
                                            background: tab.gradient,
                                            borderRadius: "4px 4px 0 0",
                                        },
                                    }
                                    : {
                                        "&:hover": {
                                            background: alpha(tab.color, 0.05),
                                        },
                                    }),
                                "& svg": {
                                    fontSize: "0.95rem",
                                    color: isActive ? tab.color : theme.palette.text.disabled,
                                    transition: "color 0.2s",
                                },
                            })}
                        >
                            {tab.icon}
                            <Typography
                                sx={{
                                    fontSize: "0.72rem",
                                    fontWeight: isActive ? 700 : 500,
                                    color: isActive ? tab.color : "text.secondary",
                                    letterSpacing: "0.2px",
                                    transition: "all 0.2s",
                                }}
                            >
                                {tab.label}
                            </Typography>
                            {isActive && (
                                <Box
                                    sx={{
                                        width: 5,
                                        height: 5,
                                        borderRadius: "50%",
                                        background: tab.gradient,
                                        ml: 0.2,
                                        animation: "bcPulse 2s infinite",
                                        "@keyframes bcPulse": {
                                            "0%": { opacity: 1, transform: "scale(1)" },
                                            "50%": { opacity: 0.4, transform: "scale(1.4)" },
                                            "100%": { opacity: 1, transform: "scale(1)" },
                                        },
                                    }}
                                />
                            )}
                        </Box>
                    );
                })}
            </Box>

            {/* ── Fields ── */}
            <Fade in key={activeTab} timeout={300}>
                <Grid container spacing={1.5}>
                    {fields.map((field) => (
                        <Grid item xs={12} sm={field.sm} key={field.key}>
                            <TextField
                                size="small"
                                variant="outlined"
                                label={field.label}
                                value={currentData[field.key] ?? ""}
                                onChange={(e) =>
                                    handleFieldChange(activeTab, field.key, e.target.value)
                                }
                                fullWidth
                                InputProps={{ style: { fontSize: "0.9em" } }}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        transition: "all 0.2s",
                                        "&:hover .MuiOutlinedInput-notchedOutline": {
                                            borderColor: alpha(activeTabConfig.color, 0.5),
                                        },
                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                            borderColor: activeTabConfig.color,
                                            borderWidth: "1.5px",
                                        },
                                    },
                                    "& .MuiInputLabel-root.Mui-focused": {
                                        color: activeTabConfig.color,
                                    },
                                }}
                            />
                        </Grid>
                    ))}
                </Grid>
            </Fade>
        </Box>
    );
};

BasketCare.propTypes = {
    data: PropTypes.shape({
        primary: PropTypes.object,
        alternative: PropTypes.object,
        finance: PropTypes.object,
    }),
    onChange: PropTypes.func,
};

export default BasketCare;
