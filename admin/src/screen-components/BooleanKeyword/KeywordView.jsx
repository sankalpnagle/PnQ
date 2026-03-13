import { Box, Typography, Paper, Divider } from "@mui/material";
import PropTypes from "prop-types";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { TEXT_COLORS, BACKGROUND_COLORS } from "../../constants/colors";

const KeywordView = ({ open, handleClose, row }) => {
  const includeQuery = row?.includeQuery || [];
  const excludeQuery = row?.excludeQuery || [];

  // 🌈 Hardcoded dark accent colors per language
  const langColors = {
    en: "#1B5E20", // dark green
    hi: "#F57F17", // dark amber
    mr: "#0D47A1", // dark blue
    gu: "#4A148C", // deep purple
    ta: "#B71C1C", // dark red
    te: "#1A237E", // indigo
    bn: "#2E7D32", // green
    ml: "#E65100", // orange
    kn: "#00695C", // teal
    pa: "#4527A0", // violet
    ur: "#880E4F", // magenta
  };

  const getLangName = (langId) => {
    const langMap = {
      en: "English",
      bn: "Bengali",
      gu: "Gujarati",
      hi: "Hindi",
      kn: "Kannada",
      ml: "Malayalam",
      mr: "Marathi",
      ne: "Nepali",
      or: "Odia",
      pa: "Punjabi",
      sd: "Sindhi",
      ta: "Tamil",
      te: "Telugu",
      ur: "Urdu",
      fr: "French",
      as: "Assamese",
    };
    return langMap[langId] || "Unknown";
  };

  const renderQuerySection = (title, queries, borderColor) => (
    <Box
      sx={{
        borderLeft: `4px solid ${borderColor}`,
        pl: 2,
        py: 1.5,
        borderRadius: 1,
        mb: 3,
        backgroundColor: BACKGROUND_COLORS.offWhite,
      }}
    >
      <Typography
        variant="subtitle1"
        fontWeight="bold"
        color="text.primary"
        mb={1}
        sx={{ textTransform: "uppercase", letterSpacing: 0.5 }}
      >
        {title}
      </Typography>

      {queries.length > 0 ? (
        queries.map((item, index) => (
          <Paper
            key={index}
            elevation={0}
            sx={{
              px: 1.5,
              py: 1,
              mb: 1,
              borderLeft: `3px solid ${langColors[item.langId] || "#9E9E9E"}`,
              transition: "all 0.2s ease",
              "&:hover": {
                transform: "translateX(4px)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: TEXT_COLORS.dark }}
            >
              {getLangName(item.langId)}:
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: TEXT_COLORS.secondary,
                pl: 1,
                mt: 0.2,
                wordBreak: "break-word",
              }}
            >
              {item.query}
            </Typography>
          </Paper>
        ))
      ) : (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontStyle: "italic" }}
        >
          No {title} Available.
        </Typography>
      )}
    </Box>
  );

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title="Keyword View"
      showCloseIcon
    >
      <Box mt={1.5}>
        {renderQuerySection("Include Queries", includeQuery, "#039045ff")}
        <Divider />
        {renderQuerySection("Exclude Queries", excludeQuery, "#d32f2f")}
      </Box>
    </BaseSlideModal>
  );
};

KeywordView.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.shape({
    includeQuery: PropTypes.array,
    excludeQuery: PropTypes.array,
  }),
};

KeywordView.defaultProps = {
  row: {
    includeQuery: [],
    excludeQuery: [],
  },
};

export default KeywordView;
