import {
  Box,
  IconButton,
  Tooltip,
  Typography,
  Paper,
  Chip,
  Stack,
} from "@mui/material";
import { useState } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ImageIcon from "@mui/icons-material/Image";
import CollectionsIcon from "@mui/icons-material/Collections";
import FileCopyIcon from "@mui/icons-material/FileCopy";
import PropTypes from "prop-types";
import { snack } from "../../../../@core/providers/SnackProvider";
import { BACKGROUND_COLORS } from "../../../../constants/colors";

const ImageIds = ({ imageIds = [] }) => {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!imageIds || imageIds.length === 0) {
    return (
      <Chip
        icon={<ImageIcon />}
        label="No images"
        size="small"
        variant="outlined"
        color="default"
        sx={{ opacity: 0.6 }}
      />
    );
  }

  const handleCopy = async (imageId, index, event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(imageId);
      setCopiedIndex(index);
      snack.success("Image ID copied to clipboard");
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      snack.error("Failed to copy image ID");
    }
  };

  const tooltipContent = (
    <Paper
      elevation={8}
      sx={{
        p: 2,
        maxWidth: "450px",
        maxHeight: "350px",
        overflowY: "auto",
        background:
          "linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(0, 0, 0, 0.08)",
        borderRadius: 2,
        "&::-webkit-scrollbar": {
          width: "8px",
        },
        "&::-webkit-scrollbar-track": {
          background: "rgba(0, 0, 0, 0.05)",
          borderRadius: "4px",
        },
        "&::-webkit-scrollbar-thumb": {
          background: "rgba(0, 0, 0, 0.2)",
          borderRadius: "4px",
          "&:hover": {
            background: "rgba(0, 0, 0, 0.3)",
          },
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        mb={1.5}
        pb={1}
        borderBottom="1px solid"
        borderColor="divider"
      >
        <CollectionsIcon color="primary" />
        <Typography variant="subtitle2" fontWeight={600} color="primary.main">
          Image IDs ({imageIds.length})
        </Typography>
      </Stack>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        {imageIds.map((imageId, index) => (
          <Paper
            key={index}
            elevation={hoveredIndex === index ? 2 : 0}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              py: 1,
              px: 1.5,
              borderRadius: 1.5,
              backgroundColor:
                hoveredIndex === index
                  ? "primary.lighter"
                  : copiedIndex === index
                  ? "success.lighter"
                  : "rgba(0, 0, 0, 0.02)",
              border: "1px solid",
              borderColor:
                hoveredIndex === index
                  ? "primary.main"
                  : copiedIndex === index
                  ? "success.main"
                  : "transparent",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              transform:
                hoveredIndex === index ? "translateX(4px)" : "translateX(0)",
              "&:hover": {
                backgroundColor: "primary.lighter",
                borderColor: "primary.main",
                transform: "translateX(4px)",
              },
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <ImageIcon
              fontSize="small"
              sx={{
                color: "primary.main",
                opacity: 0.7,
              }}
            />
            <Typography
              variant="body2"
              sx={{
                flex: 1,
                fontFamily: "monospace",
                fontSize: "0.8rem",
                wordBreak: "break-all",
                color: "text.primary",
                fontWeight: 500,
              }}
            >
              {imageId}
            </Typography>
            <Tooltip
              title={copiedIndex === index ? "Copied!" : "Copy image ID"}
              arrow
            >
              <IconButton
                size="small"
                onClick={(e) => handleCopy(imageId, index, e)}
                sx={{
                  minWidth: "32px",
                  minHeight: "32px",
                  backgroundColor:
                    copiedIndex === index
                      ? "success.main"
                      : hoveredIndex === index
                      ? "primary.main"
                      : "transparent",
                  color:
                    copiedIndex === index || hoveredIndex === index
                      ? BACKGROUND_COLORS.white
                      : "text.secondary",
                  transition: "all 0.2s",
                  "&:hover": {
                    backgroundColor: "primary.dark",
                    color: BACKGROUND_COLORS.white,
                    transform: "scale(1.1)",
                  },
                }}
              >
                {copiedIndex === index ? (
                  <CheckCircleIcon fontSize="small" />
                ) : (
                  <FileCopyIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </Paper>
        ))}
      </Box>
    </Paper>
  );

  return (
    <Tooltip
      title={tooltipContent}
      arrow
      placement="top"
      componentsProps={{
        tooltip: {
          sx: {
            maxWidth: "none",
            padding: 0,
            backgroundColor: "transparent",
            boxShadow: "none",
          },
        },
        arrow: {
          sx: {
            color: "background.paper",
            filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
          },
        },
      }}
    >
      <Chip
        icon={<CollectionsIcon />}
        label={`${imageIds.length} ${
          imageIds.length === 1 ? "image" : "images"
        }`}
        size="small"
        variant="outlined"
        color="primary"
        sx={{
          cursor: "pointer",
          fontWeight: 600,
          borderWidth: 2,
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          "&:hover": {
            backgroundColor: "primary.main",
            color: BACKGROUND_COLORS.white,
            transform: "translateY(-2px)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            "& .MuiChip-icon": {
              color: BACKGROUND_COLORS.white,
            },
          },
          "& .MuiChip-icon": {
            transition: "transform 0.3s",
          },
          "&:hover .MuiChip-icon": {
            transform: "scale(1.2) rotate(5deg)",
          },
        }}
      />
    </Tooltip>
  );
};

ImageIds.propTypes = {
  imageIds: PropTypes.arrayOf(PropTypes.string),
};

export default ImageIds;
