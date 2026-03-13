import {
  Box,
  Typography,
  IconButton,
  Card,
  CardMedia,
  CardActions,
  Tooltip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { motion } from "framer-motion";
import { useState } from "react";
import PropTypes from "prop-types";
import CopyButton from "../../../@core/CopyButton";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import { BACKGROUND_COLORS } from "../../../constants/colors";

export default function ImageCarousel({
  images,
  handleRemove,
  type = "upload",
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const visibleCount = 4; // show more thumbnails

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, images.length - visibleCount));
  };

  const isUpload = type === "upload";
  return (
    images.length > 0 && (
      <Box sx={{ mt: 1.5, position: "relative" }}>
        <Typography
          variant="subtitle1"
          sx={{
            mb: 1,
            fontWeight: "bold",
            color: "text.primary",
            fontSize: "0.9rem",
          }}
        >
          {isUpload
            ? "Uploaded Articles Preview"
            : "Available Articles for Selected Date, Publication & Page number"}
        </Typography>

        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            width: "95%",
            px: 4,
          }}
        >
          {/* Prev Button */}
          <IconButton
            onClick={prevSlide}
            sx={{
              position: "absolute",
              left: 8,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 3,
              bgcolor: BACKGROUND_COLORS.white,
              boxShadow: 2,
              "&:hover": { bgcolor: "primary.main", color: BACKGROUND_COLORS.white },
            }}
            disabled={currentIndex === 0}
          >
            <ArrowBackIosNewIcon fontSize="small" />
          </IconButton>

          {/* Images Row */}
          <motion.div
            style={{
              display: "flex",
              gap: "5px",
            }}
            animate={{
              x: -currentIndex * (140 + 16),
            }}
            transition={{ duration: 0.4 }}
          >
            {images.map((img, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05 }}
                style={{ flex: "0 0 auto" }}
              >
                <Tooltip
                  title={
                    isUpload ? (
                      ""
                    ) : (
                      <Typography component={"p"}>
                        ArticleId: {img._id} <CopyButton id={img._id} /> <br />
                        Upload Date: {formatMediaDate(
                          img.uploadDate,
                          "print"
                        )}{" "}
                        <br />
                        Article Date:{" "}
                        {formatMediaDate(img.articleDate, "print")} <br />
                      </Typography>
                    )
                  }
                  arrow
                >
                  <Card
                    sx={{
                      minWidth: 140,
                      maxWidth: 140,
                      height: 120,
                      boxShadow: 4,
                      borderRadius: 2,
                      position: "relative",
                      overflow: "hidden",
                      border: "1px solid",
                      borderColor: "grey.300",
                    }}
                  >
                    <CardMedia
                      component="img"
                      image={isUpload ? img.preview : img.imageUrl}
                      alt={`upload-${idx}`}
                      sx={{
                        height: "100%",
                        objectFit: "cover",
                        m: 1,
                        cursor: isUpload ? "default" : "pointer",
                      }}
                      onClick={() => {
                        window.open(
                          `${window.location.origin}/articleView/download-file/${img.link}`,
                          "_blank"
                        );
                      }}
                    />
                    <CardActions
                      sx={{
                        position: "absolute",
                        top: 6,
                        right: 6,
                        bgcolor: "rgba(255,255,255,0.9)",
                        borderRadius: "50%",
                        p: 0.5,
                        boxShadow: 1,
                        "&:hover": {
                          bgcolor: "error.main",
                          color: BACKGROUND_COLORS.white,
                        },
                      }}
                    >
                      {
                        /* Only show delete button for uploads, not for existing images */ isUpload && (
                          <IconButton
                            size="small"
                            onClick={() => handleRemove(idx)}
                            sx={{ p: "4px" }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )
                      }
                    </CardActions>
                  </Card>
                </Tooltip>
              </motion.div>
            ))}
          </motion.div>

          {/* Next Button */}
          <IconButton
            onClick={nextSlide}
            sx={{
              position: "absolute",
              right: 8,
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 3,
              bgcolor: BACKGROUND_COLORS.white,
              boxShadow: 2,
              "&:hover": { bgcolor: "primary.main", color: BACKGROUND_COLORS.white },
            }}
            disabled={currentIndex >= images.length - visibleCount}
          >
            <ArrowForwardIosIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    )
  );
}

ImageCarousel.propTypes = {
  images: PropTypes.array,
  handleRemove: PropTypes.func,
  type: PropTypes.oneOf(["upload", "display"]),
};
