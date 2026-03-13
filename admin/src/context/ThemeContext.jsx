import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { ThemeProvider } from "@mui/material/styles";
import createAppTheme from "../muiTheme";
import { BRAND_COLORS } from "../constants/colors";

const ThemeContext = createContext();

export const useThemeContext = () => useContext(ThemeContext);

// Helper function to generate lighter/darker variants of a color
const adjustColorLightness = (hex, percent) => {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`;
};

// Parse colors from stored string (supports single and multi-color)
const parseColors = (colorString) => {
  if (!colorString) return [BRAND_COLORS.PRIMARY];
  return colorString.split(",").filter(Boolean);
};

// Create gradient from colors array
const createGradient = (colors, direction = "135deg") => {
  if (colors.length === 1) {
    return `linear-gradient(${direction}, ${
      colors[0]
    } 0%, ${adjustColorLightness(colors[0], 20)} 100%)`;
  }
  const stops = colors.map(
    (color, i) => `${color} ${(i / (colors.length - 1)) * 100}%`
  );
  return `linear-gradient(${direction}, ${stops.join(", ")})`;
};

export const ThemeContextProvider = ({ children }) => {
  const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

  const savedPrimaryColor =
    localStorage.getItem("theme") || BRAND_COLORS.PRIMARY;
  const savedMode = localStorage.getItem("mode") || isDarkMode;

  const [primaryColor, setPrimaryColor] = useState(savedPrimaryColor);
  const [mode, setMode] = useState(savedMode);

  // Apply .dark class to document and update CSS variables
  useEffect(() => {
    const root = document.documentElement;

    // Toggle dark class on html element
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    localStorage.setItem("mode", mode);
  }, [mode]);

  // Update CSS variables when primary color changes
  useEffect(() => {
    const root = document.documentElement;
    const colors = parseColors(primaryColor);
    const mainColor = colors[0]; // First color is the main primary

    // Set primary color and its variants (using first color)
    root.style.setProperty("--primary", mainColor);
    root.style.setProperty(
      "--primary-light",
      adjustColorLightness(mainColor, 20)
    );
    root.style.setProperty(
      "--primary-dark",
      adjustColorLightness(mainColor, -20)
    );
    root.style.setProperty("--ring", mainColor);
    root.style.setProperty("--color-primary", mainColor);

    // Set secondary and tertiary colors if available
    if (colors.length >= 2) {
      root.style.setProperty("--secondary", colors[1]);
      root.style.setProperty(
        "--secondary-light",
        adjustColorLightness(colors[1], 20)
      );
      root.style.setProperty(
        "--secondary-dark",
        adjustColorLightness(colors[1], -20)
      );
    } else {
      root.style.setProperty(
        "--secondary",
        adjustColorLightness(mainColor, -15)
      );
      root.style.setProperty(
        "--secondary-light",
        adjustColorLightness(mainColor, 5)
      );
      root.style.setProperty(
        "--secondary-dark",
        adjustColorLightness(mainColor, -30)
      );
    }

    if (colors.length >= 3) {
      root.style.setProperty("--tertiary", colors[2]);
      root.style.setProperty(
        "--tertiary-light",
        adjustColorLightness(colors[2], 20)
      );
      root.style.setProperty(
        "--tertiary-dark",
        adjustColorLightness(colors[2], -20)
      );
    } else {
      root.style.setProperty("--tertiary", adjustColorLightness(mainColor, 15));
      root.style.setProperty(
        "--tertiary-light",
        adjustColorLightness(mainColor, 30)
      );
      root.style.setProperty("--tertiary-dark", mainColor);
    }

    // Update gradients
    root.style.setProperty(
      "--gradient-primary",
      createGradient(colors, "135deg")
    );
    root.style.setProperty(
      "--gradient-primary-horizontal",
      createGradient(colors, "90deg")
    );
    root.style.setProperty(
      "--gradient-primary-vertical",
      createGradient(colors, "180deg")
    );
    root.style.setProperty(
      "--gradient-primary-radial",
      colors.length === 1
        ? `radial-gradient(circle, ${mainColor} 0%, ${adjustColorLightness(
            mainColor,
            -20
          )} 100%)`
        : `radial-gradient(circle, ${colors.join(", ")})`
    );

    localStorage.setItem("theme", primaryColor);
  }, [primaryColor]);

  // Get main color for MUI theme (first color in the array)
  const mainColor = useMemo(() => parseColors(primaryColor)[0], [primaryColor]);
  const theme = useMemo(
    () => createAppTheme(mainColor, mode),
    [mainColor, mode]
  );

  const updateTheme = (color) => {
    setPrimaryColor(color);
  };

  const updateMode = (newMode) => {
    setMode(newMode);
  };

  // Export additional helpers for components
  const themeColors = useMemo(() => parseColors(primaryColor), [primaryColor]);
  const gradient = useMemo(() => createGradient(themeColors), [themeColors]);

  const contextValue = useMemo(
    () => ({
      primaryColor,
      themeColors,
      gradient,
      updateTheme,
      updateMode,
      themeMode: mode,
      isDarkMode: mode === "dark",
    }),
    [primaryColor, themeColors, gradient, mode]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeContext.Provider>
  );
};
