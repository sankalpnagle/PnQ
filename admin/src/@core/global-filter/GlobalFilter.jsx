import { useState, useRef, useEffect } from "react";
import {
  Box,
  IconButton,
  Drawer,
  Typography,
  Badge,
  Paper,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import useSettings from "../../hooks/useSettings";
import { Close, Tune } from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import PropTypes from "prop-types";
import { BACKGROUND_COLORS } from "../../constants/colors";

const GlobalFilter = ({ children, top = 100 }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { filterTopPosition } = useSettings();
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const filterButtonRef = useRef(null);

  const toggleDrawer = (open) => (event) => {
    if (
      event.type === "keydown" &&
      (event.key === "Tab" || event.key === "Shift")
    ) {
      return;
    }
    setIsDrawerOpen(open);
  };

  const handleMouseDown = (e) => {
    if (!filterButtonRef.current) return;
    const rect = filterButtonRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <Box>
      <Box
        ref={filterButtonRef}
        onMouseDown={handleMouseDown}
        sx={{
          zIndex: 999,
          position: "absolute",
          right: position.x ? "auto" : 16,
          left: position.x || "auto",
          top: position.y || top,
          cursor: isDragging ? "grabbing" : "grab",
        }}
      >
        <Badge
          badgeContent={0}
          color="primary"
          sx={{
            "& .MuiBadge-badge": {
              backgroundColor: "primary.main",
              color: BACKGROUND_COLORS.white,
              fontWeight: 600,
              fontSize: "0.75rem",
              minWidth: "20px",
              height: "20px",
              borderRadius: "10px",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
            },
          }}
        >
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <IconButton
              onClick={toggleDrawer(true)}
              sx={{
                backgroundColor: "primary.main",
                color: BACKGROUND_COLORS.white,
                borderRadius: "16px",
                width: "48px",
                height: "48px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
                border: "2px solid",
                borderColor: "primary.main",
                backdropFilter: "blur(10px)",
                "&:hover": {
                  backgroundColor: "primary.dark",
                  boxShadow: "0 8px 25px rgba(0, 0, 0, 0.25)",
                  transform: "translateY(-2px)",
                },
                "&:active": {
                  transform: "translateY(0)",
                },
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              size="large"
            >
              <FilterAltIcon sx={{ fontSize: "1.5rem" }} />
            </IconButton>
          </motion.div>
        </Badge>
      </Box>

      {/* Enhanced Drawer component */}
      <Drawer
        anchor={filterTopPosition || "top"}
        open={isDrawerOpen}
        onClose={toggleDrawer(false)}
        PaperProps={{
          sx: {
            padding: 1,
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
          },
        }}
      >
        <Box
          sx={{
            width: "100%",

            backdropFilter: "blur(20px)",
          }}
        >
          {/* Enhanced Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 3,
              pb: 2,
              borderBottom: "2px solid",
              borderColor: "primary.main",
              borderRadius: "12px 12px 0 0",
              padding: "16px 20px",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  backgroundColor: "primary.main",
                  borderRadius: "12px",
                  padding: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
                }}
              >
                <Tune sx={{ color: BACKGROUND_COLORS.white, fontSize: "1.5rem" }} />
              </Box>
              <Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 700,
                    color: "primary.main",
                    fontSize: "1.25rem",
                    letterSpacing: "0.5px",
                    textTransform: "uppercase",
                  }}
                >
                  Advanced Filters
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.875rem",
                    mt: 0.5,
                  }}
                >
                  Customize your data view with powerful filtering options
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <motion.div
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <IconButton
                  onClick={() => setIsDrawerOpen(false)}
                  sx={{
                    backgroundColor: "var(--muted)",
                    color: "text.secondary",
                    borderRadius: "12px",
                    width: "40px",
                    height: "40px",
                    "&:hover": {
                      backgroundColor: "primary.main",
                      color: BACKGROUND_COLORS.white,
                      transform: "rotate(90deg)",
                    },
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  }}
                >
                  <Close sx={{ fontSize: "1.25rem" }} />
                </IconButton>
              </motion.div>
            </Box>
          </Box>

          {/* Enhanced Content Area */}
          <AnimatePresence>
            {isDrawerOpen && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{
                  type: "spring",
                  stiffness: 100,
                  damping: 20,
                  duration: 0.3,
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid",
                    borderColor: "var(--border)",
                    borderRadius: "16px",
                    padding: 3,
                    // background: "rgba(255, 255, 255, 0.8)",
                    backdropFilter: "blur(10px)",
                    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
                    position: "relative",
                    overflow: "hidden",
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      borderRadius: "16px 16px 0 0",
                    },
                  }}
                >
                  <Box
                    sx={{
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    {children}
                  </Box>
                </Paper>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Drawer>
    </Box>
  );
};

GlobalFilter.propTypes = {
  children: PropTypes.node.isRequired,
  top: PropTypes.number,
};

export default GlobalFilter;
