import { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  Badge,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import { Close, Tune } from "@mui/icons-material";
import { motion } from "framer-motion";
import PropTypes from "prop-types";
import { BACKGROUND_COLORS } from "../../constants/colors";

const BUTTON_SIZE = 48;
const STORAGE_KEY = "filterButtonPosition";

const FilterDialog = ({
  children,
  buttonPosition = { top: 100, right: 16 },
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(buttonPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });
  const constraintsRef = useRef(null);

  // Validate position is within bounds
  const validatePosition = useCallback(
    (pos) => {
      const maxTop = windowSize.height - BUTTON_SIZE;
      const maxRight = windowSize.width - BUTTON_SIZE;
      return {
        top: Math.max(0, Math.min(pos.top, maxTop)),
        right: Math.max(0, Math.min(pos.right, maxRight)),
      };
    },
    [windowSize]
  );

  // Load saved position from localStorage on mount
  useEffect(() => {
    const savedPosition = localStorage.getItem(STORAGE_KEY);
    if (savedPosition) {
      try {
        const parsed = JSON.parse(savedPosition);
        // Validate saved position is within bounds
        if (
          parsed.top >= 0 &&
          parsed.top <= window.innerHeight - BUTTON_SIZE &&
          parsed.right >= 0 &&
          parsed.right <= window.innerWidth - BUTTON_SIZE
        ) {
          setPosition(parsed);
        }
      } catch (e) {
        // Invalid saved position, use default
      }
    }
  }, []);

  // Update window size on resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
      // Validate and adjust position if window is resized smaller
      setPosition((prev) => {
        const validated = validatePosition(prev);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
        return validated;
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [validatePosition]);

  // Safety check: Validate position on mount and when window size changes
  useEffect(() => {
    if (windowSize.width > 0 && windowSize.height > 0) {
      setPosition((prev) => {
        const validated = validatePosition(prev);
        if (validated.top !== prev.top || validated.right !== prev.right) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
          return validated;
        }
        return prev;
      });
    }
  }, [windowSize, validatePosition]);

  const handleOpen = () => {
    if (!isDragging) {
      setIsOpen(true);
    }
  };
  const handleClose = () => setIsOpen(false);

  return (
    <>
      {/* Floating Filter Button */}
      <Box
        ref={constraintsRef}
        component={motion.div}
        drag
        dragMomentum={false}
        dragConstraints={{
          top: 0,
          left: 0,
          right: windowSize.width - BUTTON_SIZE,
          bottom: windowSize.height - BUTTON_SIZE,
        }}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={(event) => {
          const rect = event.target.getBoundingClientRect();
          const newPosition = {
            top: rect.top,
            right: window.innerWidth - rect.right,
          };
          // Validate and clamp position to ensure it stays within bounds
          const validatedPosition = validatePosition(newPosition);
          setPosition(validatedPosition);
          // Save to localStorage
          localStorage.setItem(STORAGE_KEY, JSON.stringify(validatedPosition));
          // Small delay to prevent click event from firing after drag
          setTimeout(() => setIsDragging(false), 100);
        }}
        sx={{
          zIndex: 999,
          position: "fixed",
          right: position.right,
          top: position.top,
          cursor: "grab",
          "&:active": {
            cursor: "grabbing",
          },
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
              onClick={handleOpen}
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

      {/* Filter Dialog */}
      <Dialog
        open={isOpen}
        onClose={handleClose}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
          },
        }}
      >
        {/* Dialog Header */}
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pb: 2,
            borderBottom: "2px solid",
            borderColor: "primary.main",
            background:
              "linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(255, 255, 255, 0) 100%)",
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

          <motion.div
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <IconButton
              onClick={handleClose}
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
        </DialogTitle>

        {/* Dialog Content */}
        <DialogContent
          sx={{
            pt: 3,
            pb: 3,
          }}
        >
          {children}
        </DialogContent>
      </Dialog>
    </>
  );
};

FilterDialog.propTypes = {
  children: PropTypes.node.isRequired,
  buttonPosition: PropTypes.shape({
    top: PropTypes.number,
    right: PropTypes.number,
  }),
};

export default FilterDialog;
