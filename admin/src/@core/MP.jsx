import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import BuildIcon from "@mui/icons-material/Build";
import { motion } from "framer-motion";
import { BACKGROUND_COLORS } from "../constants/colors";

const MP = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date) =>
    date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: BACKGROUND_COLORS.paper,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        textAlign: "center",
      }}
    >
      {/* Framer Bouncing Icon */}
      <motion.div
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          duration: 1.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: BACKGROUND_COLORS.white,
          borderRadius: "50%",
          width: 120,
          height: 120,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <BuildIcon sx={{ fontSize: 60, color: "#f57c00" }} />
      </motion.div>

      <Typography variant="h4" mt={4} fontWeight={600} color="text.primary">
        We&apos;ll be right back, Thanks for your patience!
      </Typography>

      <Typography variant="body1" mt={2} color="text.secondary" maxWidth={400}>
        This <b>Page</b> is currently undergoing scheduled maintenance. We’ll be
        back shortly. Thanks for your patience!
      </Typography>

      <Typography variant="h6" mt={4} color="text.primary" fontWeight={500}>
        {formatTime(currentTime)}
      </Typography>
    </Box>
  );
};

export default MP;
