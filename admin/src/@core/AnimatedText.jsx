import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";

const AnimatedTextBanner = ({ sentence }) => {
  return (
    <Box
      sx={{
        width: "100%",
        borderRadius: "5px",
        overflow: "hidden",
        backgroundColor: "primary.main",
        color: "primary.contrastText",
      }}
    >
      <Typography
        component="div"
        sx={{
          display: "inline-block",
          whiteSpace: "nowrap",
          animation: "scrollText 15s linear infinite",
        }}
      >
        {sentence}
      </Typography>

      <style>{`
        @keyframes scrollText {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </Box>
  );
};

AnimatedTextBanner.propTypes = {
  sentence: PropTypes.string.isRequired,
};

export default AnimatedTextBanner;
