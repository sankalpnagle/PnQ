import PropTypes from "prop-types";
import { useRef } from "react";
import { Box, Button, Typography } from "@mui/material";
import { motion } from "framer-motion";
import ArrowLeftIcon from "@mui/icons-material/ArrowLeft";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";

const HorizontalMenuBar = ({
  menuOptions,
  selectedMenu = "",
  setSelectedMenu = () => {},
}) => {
  const scrollContainerRef = useRef(null);

  const handleScrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -200, behavior: "smooth" });
    }
  };

  const handleScrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 200, behavior: "smooth" });
    }
  };

  const handleMenuClick = (menu) => {
    setSelectedMenu(menu);
  };

  return (
    <Box
      sx={{
        border: "1px solid var(--border)",
        p: 0.5,
        borderRadius: "15px",
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        width: "100%",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Left Scroll Button */}
      <Button
        size="small"
        variant="contained"
        onClick={handleScrollLeft}
        sx={{ borderRadius: "14px" }}
      >
        <ArrowLeftIcon />
      </Button>

      {/* Scrollable Container */}
      <motion.div
        ref={scrollContainerRef}
        style={{
          display: "flex",
          overflowX: "hidden",
          gap: "8px",
          alignItems: "center",
          flexWrap: "nowrap",
          width: "100%",
          scrollbarWidth: "none",
        }}
        sx={{
          "::-webkit-scrollbar": { display: "none" },
        }}
      >
        {menuOptions.map((menu, index) => (
          <motion.div
            key={index}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
          >
            <Button
              key={menu.label}
              size="small"
              onClick={() => handleMenuClick(menu.label)}
              startIcon={menu.icon}
              sx={(theme) => ({
                border:
                  selectedMenu === menu.label
                    ? `2px solid ${theme.palette.primary.main}`
                    : "none",
              })}
            >
              <Typography
                variant="caption"
                whiteSpace="nowrap"
                sx={{
                  fontWeight: 900, // Max standard weight
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                  fontSize: "0.75rem", // slightly larger if needed
                }}
              >
                {menu.label}
              </Typography>
            </Button>
          </motion.div>
        ))}
      </motion.div>

      {/* Right Scroll Button */}
      <Button
        size="small"
        variant="contained"
        onClick={handleScrollRight}
        sx={{ borderRadius: "14px" }}
      >
        <ArrowRightIcon />
      </Button>
    </Box>
  );
};

HorizontalMenuBar.propTypes = {
  menuOptions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.node,
    })
  ).isRequired,
  selectedMenu: PropTypes.string,
  setSelectedMenu: PropTypes.func,
};
export default HorizontalMenuBar;
