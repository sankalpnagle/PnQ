import PropTypes from "prop-types";
import { Box, Tooltip } from "@mui/material";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { BACKGROUND_COLORS } from "../../../../constants/colors";

const MotionBox = motion(Box);

const ShinyThumbnail = ({ src }) => {
  const [cacheBustValue, setCacheBustValue] = useState(Date.now());

  useEffect(() => {
    setCacheBustValue(Date.now());
  }, [src]);

  const cacheBustingSrc = src
    ? `${src}${src.includes("?") ? "&" : "?"}cb=${cacheBustValue}`
    : src;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        flexDirection: "column",
      }}
    >
      <Tooltip
        title={
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: 300,
              width: 300,
              overflow: "hidden",
              backgroundPosition: "center",
              backgroundClip: "unset",
              objectFit: "contain",
              p: 0,
              border: 1,
              borderColor: "primary.main",
              borderRadius: 1,
              backgroundColor: BACKGROUND_COLORS.white,
            }}
          >
            <img
              src={cacheBustingSrc}
              alt="Thumbnail"
              style={{
                width: "100%",
                height: "auto",
                objectFit: "contain",
                display: "block",
                margin: "auto",
              }}
            />
          </Box>
        }
        placement="right"
        arrow
      >
        <MotionBox
          initial={{ boxShadow: "0 0 0px rgba(25, 118, 210, 0)" }}
          animate={{
            boxShadow: [
              "0 0 0px rgba(25, 118, 210, 0)",
              "0 0 10px rgba(25, 118, 210, 0.6)",
              "0 0 14px rgba(25, 118, 210, 0.4)",
              "0 0 10px rgba(25, 118, 210, 0.6)",
              "0 0 0px rgba(25, 118, 210, 0)",
            ],
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          sx={{
            border: "2px solid",
            borderColor: "primary.main",
            borderRadius: "6px",
            p: 0.5,
            width: "fit-content",
            cursor: "pointer",
          }}
        >
          <img
            src={cacheBustingSrc}
            alt="thumbnail"
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "4px",
              objectFit: "contain",
              backgroundColor: BACKGROUND_COLORS.paper,
            }}
          />
        </MotionBox>
      </Tooltip>
    </div>
  );
};

ShinyThumbnail.propTypes = {
  src: PropTypes.string.isRequired,
};

export default ShinyThumbnail;
