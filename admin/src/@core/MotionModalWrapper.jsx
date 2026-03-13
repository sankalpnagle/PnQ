import { motion } from "framer-motion";
import { Box } from "@mui/material";

const ModalMotionWrapper = ({ children }) => {
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
  };

  const transition = {
    duration: 0.4,
    ease: "easeInOut",
  };

  return (
    <Box
      component={motion.div}
      variants={modalVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={transition}
      sx={{
        bgcolor: "background.paper",
        borderRadius: 2,
        boxShadow: 24,
      }}
    >
      {children}
    </Box>
  );
};

export default ModalMotionWrapper;
