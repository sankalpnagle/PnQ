import { useEffect, useState } from "react";
import { Box, IconButton } from "@mui/material";
import WbSunnyIcon from "@mui/icons-material/WbSunny"; // 🌞 new sun icon
import DarkModeIcon from "@mui/icons-material/DarkMode"; // 🌙 moon icon
import { useThemeContext } from "../../context/ThemeContext";
import { BRAND_COLORS, TEXT_COLORS } from "../../constants/colors";

const ThemeToggle = () => {
  const { updateMode, updateTheme } = useThemeContext();
  const [activeMode, setActiveMode] = useState("light");
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const storedMode = localStorage.getItem("mode");
    if (storedMode) {
      setActiveMode(storedMode);
      updateMode(storedMode);
    }
  }, [updateMode]);

  const handleModeChange = () => {
    const newMode = activeMode === "dark" ? "light" : "dark";
    setActiveMode(newMode);
    updateMode(newMode);
    localStorage.setItem("mode", newMode);
    const color = newMode === "dark" ? TEXT_COLORS.primary : TEXT_COLORS.dark;
    localStorage.setItem("theme", color);
    updateTheme(color);
  };

  const isDark = activeMode === "dark";

  return (
    <IconButton
      onClick={handleModeChange}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        width: 36,
        height: 36,
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid rgba(255,255,255,0.3)",
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
        color: "primary.contrastText",
        transition: "all 0.3s ease",
        "&:hover": {
          backgroundColor: "rgba(255,255,255,0.2)",
          transform: "translateY(-2px)",
          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
          borderColor: "rgba(255,255,255,0.5)",
        },
      }}
    >
      {isDark ? (
        <DarkModeIcon fontSize="small" />
      ) : (
        <WbSunnyIcon fontSize="small" />
      )}
    </IconButton>
  );
};

export default ThemeToggle;
