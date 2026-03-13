import { Box, Select, MenuItem, FormControl, ListSubheader } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import { useThemeContext } from "../../context/ThemeContext";

import { THEME_OPTIONS } from "../../constants/colors";

// Serialize colors for storage
const serializeColors = (colors) => colors.join(",");
const deserializeColors = (str) => str?.split(",") || ["#3B82F6"];

const HeaderColorPicker = () => {
  const { updateTheme, primaryColor } = useThemeContext();

  // Get current selection
  const currentColors = deserializeColors(primaryColor);
  const allOptions = [
    ...THEME_OPTIONS.single,
    ...THEME_OPTIONS.twoColor,
    ...THEME_OPTIONS.threeColor,
  ];
  const validValues = allOptions.map((opt) => serializeColors(opt.colors));
  const isValueValid = validValues.includes(primaryColor);
  const safeValue = isValueValid ? primaryColor : "#3B82F6";
  const currentOption = allOptions.find(
    (opt) => serializeColors(opt.colors) === safeValue
  );

  const handleColorChange = (event) => {
    const value = event.target.value;
    localStorage.setItem("theme", value);
    updateTheme(value);
  };

  // Render overlapping color circles
  const ColorCircles = ({ colors, size = 22 }) => (
    <Box sx={{ display: "flex", alignItems: "center", position: "relative", width: size + (colors.length - 1) * (size * 0.6) }}>
      {colors.map((color, index) => (
        <Box
          key={index}
          sx={{
            width: size,
            height: size,
            borderRadius: "50%",
            backgroundColor: color,
            boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
            border: "2px solid var(--background)",
            position: "absolute",
            left: index * (size * 0.6),
            zIndex: colors.length - index,
          }}
        />
      ))}
    </Box>
  );

  const renderMenuItem = (option, isSelected) => (
    <MenuItem
      key={option.id}
      value={serializeColors(option.colors)}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        py: 1,
        "&:hover": {
          backgroundColor: `${option.colors[0]}15`,
        },
        "&.Mui-selected": {
          backgroundColor: `${option.colors[0]}20`,
          "&:hover": {
            backgroundColor: `${option.colors[0]}30`,
          },
        },
      }}
    >
      <Box sx={{ minWidth: 55, display: "flex", alignItems: "center" }}>
        <ColorCircles colors={option.colors} size={22} />
      </Box>
      <span style={{ fontSize: "0.85em", flex: 1 }}>{option.name}</span>
      {isSelected && <CheckIcon sx={{ fontSize: 16, color: option.colors[0] }} />}
    </MenuItem>
  );

  return (
    <FormControl size="small">
      <Select
        value={safeValue}
        onChange={handleColorChange}
        sx={{
          minWidth: 160,
          height: 36,
          borderRadius: "12px",
          backgroundColor: "rgba(255, 255, 255, 0.15)",
          border: "1px solid rgba(255,255,255,0.3)",
          color: "primary.contrastText",
          fontSize: "0.85em",
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center",
            gap: 1,
            py: 0.5,
          },
          "& .MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
          "&:hover": {
            backgroundColor: "rgba(255,255,255,0.25)",
          },
          "& .MuiSvgIcon-root": {
            color: "primary.contrastText",
          },
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              borderRadius: "12px",
              mt: 1,
              maxHeight: 400,
              minWidth: 220,
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
            },
          },
        }}
        renderValue={() => (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <ColorCircles colors={currentColors} size={16} />
            <span>{currentOption?.name || "Theme"}</span>
          </Box>
        )}
      >
        {/* Single Colors */}
        <ListSubheader sx={{ fontWeight: "bold", fontSize: "0.75em", color: "text.secondary", lineHeight: 2.5 }}>
          Single Color
        </ListSubheader>
        {THEME_OPTIONS.single.map((option) =>
          renderMenuItem(option, primaryColor === serializeColors(option.colors))
        )}

        {/* 2-Color Combos */}
        <ListSubheader sx={{ fontWeight: "bold", fontSize: "0.75em", color: "text.secondary", mt: 1, lineHeight: 2.5 }}>
          2-Color Combo
        </ListSubheader>
        {THEME_OPTIONS.twoColor.map((option) =>
          renderMenuItem(option, primaryColor === serializeColors(option.colors))
        )}

        {/* 3-Color Combos */}
        <ListSubheader sx={{ fontWeight: "bold", fontSize: "0.75em", color: "text.secondary", mt: 1, lineHeight: 2.5 }}>
          3-Color Combo
        </ListSubheader>
        {THEME_OPTIONS.threeColor.map((option) =>
          renderMenuItem(option, primaryColor === serializeColors(option.colors))
        )}
      </Select>
    </FormControl>
  );
};

export default HeaderColorPicker;
