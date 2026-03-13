import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { parseBracketsWithColors } from "./utils";
import { KEYWORD_COLORS, BORDER_COLORS } from "../../constants/colors";

const ColoredQueryDisplay = ({ query, sx = {} }) => {
  if (!query) return null;

  const parsedParts = parseBracketsWithColors(query);

  return (
    <Box
      sx={{
        p: 1.5,
        backgroundColor: KEYWORD_COLORS.background,
        borderRadius: 1,
        border: `1px solid ${BORDER_COLORS.light}`,
        fontFamily: "monospace",
        fontSize: "0.875rem",
        lineHeight: 1.6,
        wordBreak: "break-word",
        whiteSpace: "pre-wrap",
        ...sx,
      }}
    >
      {parsedParts.map((part, index) => {
        if (part.isBracket) {
          return (
            <Typography
              key={index}
              component="span"
              sx={{
                color: part.color,
                fontWeight: "bold",
                fontSize: "1.1em",
                textShadow: `0 0 2px ${part.color}40`,
              }}
            >
              {part.text}
            </Typography>
          );
        }
        return (
          <Typography key={index} component="span" sx={{ color: KEYWORD_COLORS.text }}>
            {part.text}
          </Typography>
        );
      })}
    </Box>
  );
};

ColoredQueryDisplay.propTypes = {
  query: PropTypes.string.isRequired,
  sx: PropTypes.object,
};

export default ColoredQueryDisplay;
