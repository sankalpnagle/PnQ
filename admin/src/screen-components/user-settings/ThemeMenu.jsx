import { Box, Grid, useTheme, Typography, ListSubheader } from "@mui/material";
import { useThemeContext } from "../../context/ThemeContext";
import { useEffect, useState } from "react";
import CheckIcon from "@mui/icons-material/Check";
import { motion } from "framer-motion";
import { THEME_OPTIONS } from "../../constants/colors";

const serializeColors = (colors) => colors.join(",");

const ThemeMenu = () => {
  const theme = useTheme();
  const { updateTheme, primaryColor } = useThemeContext();
  const [selectedTheme, setSelectedTheme] = useState("");

  useEffect(() => {
    setSelectedTheme(primaryColor);
  }, [primaryColor]);

  const handleColorChange = (color) => {
    localStorage.setItem("theme", color);
    updateTheme(color);
  };

  const ColorCircles = ({ colors, size = 24 }) => (
    <Box sx={{ display: "flex", alignItems: "center", position: "relative", width: size + (colors.length - 1) * (size * 0.6), height: size }}>
      {colors.map((color, index) => (
        <Box
          key={index}
          sx={{
            width: size,
            height: size,
            borderRadius: "50%",
            backgroundColor: color,
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            border: "2px solid var(--background)",
            position: "absolute",
            left: index * (size * 0.6),
            zIndex: colors.length - index,
          }}
        />
      ))}
    </Box>
  );

  const ThemeOption = ({ option }) => {
    const colorStr = serializeColors(option.colors);
    const isSelected = selectedTheme === colorStr;

    return (
      <Grid item xs={12} sm={6} md={4} key={option.id}>
        <Box
          component={motion.div}
          onClick={() => handleColorChange(colorStr)}
          whileHover={{
            scale: 1.02,
            boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.15)",
          }}
          whileTap={{ scale: 0.98 }}
          sx={{
            position: "relative",
            p: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 2,
            border: `1px solid ${isSelected ? theme.palette.primary.main : theme.palette.divider}`,
            cursor: "pointer",
            backgroundColor: isSelected ? `${option.colors[0]}10` : "background.paper",
            borderRadius: "16px",
            transition: "all 0.2s ease",
            "&:hover": {
              borderColor: theme.palette.primary.main,
            }
          }}
        >
          <Box sx={{ minWidth: 50, display: "flex", justifyContent: "center" }}>
            <ColorCircles colors={option.colors} size={24} />
          </Box>
          <Typography variant="body2" sx={{ fontWeight: isSelected ? 600 : 400, flex: 1 }}>
            {option.name}
          </Typography>
          {isSelected && (
            <CheckIcon
              sx={{
                color: theme.palette.primary.main,
                fontSize: 20
              }}
            />
          )}
        </Box>
      </Grid>
    );
  };

  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: 1 }}>
        Single Colors
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {THEME_OPTIONS.single.map((option) => (
          <ThemeOption key={option.id} option={option} />
        ))}
      </Grid>

      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: 1 }}>
        2-Color Combinations
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {THEME_OPTIONS.twoColor.map((option) => (
          <ThemeOption key={option.id} option={option} />
        ))}
      </Grid>

      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: 1 }}>
        3-Color Combinations
      </Typography>
      <Grid container spacing={2}>
        {THEME_OPTIONS.threeColor.map((option) => (
          <ThemeOption key={option.id} option={option} />
        ))}
      </Grid>
    </Box>
  );
};

export default ThemeMenu;
