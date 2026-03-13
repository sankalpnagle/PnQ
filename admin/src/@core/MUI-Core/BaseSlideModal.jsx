import PropTypes from "prop-types";
import { Modal, Backdrop, Box, Typography, IconButton } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

const MotionDiv = motion.div;

const sizeMap = {
  xs: 30,
  sm: 50,
  md: 60,
  lg: 75,
  xl: 90,
  xxl: 100,
};

const BaseSlideModal = ({
  open,
  onClose,
  children,
  size = "md",
  height,
  title,
  showCloseIcon = false,
  extraHeaderContent,
}) => {
  const modalWidth = sizeMap[size] || sizeMap.md;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 300,
        sx: { backgroundColor: "rgba(0, 0, 0, 0.4)" },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: `${modalWidth}vw`,
          maxHeight: height || "90vh",
          outline: "none",
        }}
      >
        <AnimatePresence>
          {open && (
            <MotionDiv
              key="modal-content"
              initial={{ y: -200, opacity: 0 }}
              animate={{
                y: 0,
                opacity: 1,
                transition: {
                  type: "spring",
                  stiffness: 300,
                  damping: 10,
                  mass: 0.2,
                },
              }}
              exit={{
                y: -200,
                opacity: 0,
                transition: {
                  duration: 0.3,
                  ease: "easeInOut",
                },
              }}
            >
              <Box
                sx={{
                  backgroundColor: (theme) => theme.palette.background.paper,
                  borderRadius: 2,
                  padding: 2,
                  boxShadow: 3,
                  maxHeight: height || "90vh", // ✅ fixed here too
                  overflow: "auto",
                }}
              >
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  {!!title && <Typography variant="h6">{title}</Typography>}
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {extraHeaderContent}
                    {showCloseIcon && (
                      <IconButton onClick={onClose}>
                        <CloseRoundedIcon />
                      </IconButton>
                    )}
                  </Box>
                </Box>

                {children}
              </Box>
            </MotionDiv>
          )}
        </AnimatePresence>
      </Box>
    </Modal>
  );
};

BaseSlideModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(["xs", "sm", "md", "lg", "xl", "xxl"]),
  height: PropTypes.string,
  title: PropTypes.string,
  showCloseIcon: PropTypes.bool,
  extraHeaderContent: PropTypes.node,
};

export default BaseSlideModal;
