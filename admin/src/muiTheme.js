import { createTheme } from "@mui/material/styles";
import {
  BACKGROUND_COLORS,
  TEXT_COLORS,
  BORDER_COLORS,
  BRAND_COLORS,
} from "./constants/colors";

// Helper to lighten a hex color
const lightenColor = (hex, percent = 20) => {
  try {
    if (!hex || typeof hex !== "string") return BRAND_COLORS.PRIMARY;
    const cleanHex = hex.replace("#", "");
    if (!/^[0-9A-Fa-f]{6}$/.test(cleanHex)) return hex; // Return original if invalid
    const num = parseInt(cleanHex, 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, Math.max(0, (num >> 16) + amt));
    const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
    const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
    return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
  } catch {
    return hex || BRAND_COLORS.PRIMARY;
  }
};

const createAppTheme = (primaryColor = BRAND_COLORS.PRIMARY, mode = "light") =>
  createTheme({
    typography: {
      fontFamily: `"Plus Jakarta Sans", sans-serif`,
      fontSize: 13,
      allVariants: {
        color:
          mode === "dark" ? TEXT_COLORS.darkModeLight : TEXT_COLORS.primary,
      },
    },
    palette: {
      mode,
      primary: {
        main: primaryColor,
        light: lightenColor(primaryColor, 25),
        dark: lightenColor(primaryColor, -20),
        contrastText: BACKGROUND_COLORS.white,
      },
      secondary: {
        main: mode === "dark" ? BORDER_COLORS.dark : "#f1f1f1",
        dark: mode === "dark" ? "#303030" : BORDER_COLORS.light,
      },
      background: {
        default:
          mode === "dark" ? BACKGROUND_COLORS.dark : BACKGROUND_COLORS.white,
        paper:
          mode === "dark"
            ? BACKGROUND_COLORS.darkPaper
            : BACKGROUND_COLORS.paper,
      },
      text: {
        primary:
          mode === "dark" ? TEXT_COLORS.darkModePrimary : TEXT_COLORS.primary,
        secondary:
          mode === "dark"
            ? TEXT_COLORS.darkModeSecondary
            : TEXT_COLORS.secondary,
      },
      error: {
        main: "#FF0000",
      },
    },
    shadows: Array(25).fill("none"),
    components: {
      MuiTableCell: {
        styleOverrides: {
          head: {
            background: "var(--gradient-primary)",
            color: BACKGROUND_COLORS.white,
            fontWeight: "bold",
            boxShadow:
              mode === "dark"
                ? "0px 4px 8px rgba(255, 255, 255, 0.1)"
                : "0px 4px 8px rgba(0, 0, 0, 0.2)",
          },
        },
      },
      MuiDataGrid: {
        styleOverrides: {
          columnHeaders: {
            fontWeight: "bold",
          },
          columnHeaderTitle: {
            fontWeight: "bold",
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            margin: "4px 8px",
            padding: "12px 16px",
            borderRadius: "12px",
            fontSize: "0.875rem",
            fontWeight: 500,
            color:
              mode === "dark"
                ? TEXT_COLORS.darkModeMenu
                : TEXT_COLORS.lightModeMenu,
            backgroundColor: "transparent",
            border: "1px solid transparent",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            position: "relative",
            overflow: "hidden",

            "&:hover": {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.08)"
                  : "rgba(0, 0, 0, 0.04)",
              transform: "translateX(8px)",
              borderColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(0, 0, 0, 0.1)",
              boxShadow:
                mode === "dark"
                  ? "0 4px 12px rgba(255, 255, 255, 0.1)"
                  : "0 4px 12px rgba(0, 0, 0, 0.08)",
            },

            "&.Mui-selected": {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.12)"
                  : "rgba(25, 118, 210, 0.12)",
              color: mode === "dark" ? BACKGROUND_COLORS.white : primaryColor,
              fontWeight: 600,
              borderColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.2)"
                  : "rgba(25, 118, 210, 0.3)",
              boxShadow:
                mode === "dark"
                  ? "0 4px 16px rgba(255, 255, 255, 0.15)"
                  : "0 4px 16px rgba(25, 118, 210, 0.15)",

              "&:hover": {
                backgroundColor:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.16)"
                    : "rgba(25, 118, 210, 0.16)",
                transform: "translateX(8px) scale(1.02)",
              },

              "&::before": {
                content: '""',
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: "4px",
                backgroundColor:
                  mode === "dark" ? BACKGROUND_COLORS.white : primaryColor,
                borderRadius: "0 2px 2px 0",
              },
            },

            "&.Mui-focusVisible": {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.12)"
                  : "rgba(0, 0, 0, 0.08)",
              outline: "none",
            },

            "&:active": {
              transform: "translateX(8px) scale(0.98)",
              transition: "all 0.1s ease",
            },
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor:
              mode === "dark"
                ? BACKGROUND_COLORS.darkDrawer
                : BACKGROUND_COLORS.white,
            boxShadow:
              mode === "dark"
                ? "0px 4px 8px rgba(255, 255, 255, 0.1)"
                : "0px 4px 8px rgba(0, 0, 0, 0.2)",
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            backgroundColor:
              mode === "dark" ? BORDER_COLORS.dark : BORDER_COLORS.light,
          },
          bar: {
            backgroundColor:
              mode === "dark" ? BACKGROUND_COLORS.white : primaryColor,
          },
        },
      },
    },
  });

export default createAppTheme;
