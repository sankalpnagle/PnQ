import PropTypes from "prop-types";
import { Box, Divider, Typography } from "@mui/material";

const ComponentSplitter = ({ title }) => {
  return (
    <Box display="flex" alignItems="center" sx={{ my: 1 }}>
      {/* Left line */}
      <Divider sx={{ flexGrow: 1, borderColor: "grey.400" }} />

      {/* Text container */}
      <Box
        sx={{
          border: "1px solid",
          borderColor: "grey.400",
          borderRadius: 2,
          px: 3,
          py: 1,
          backgroundColor: "background.paper",
          mx: 2, // space between lines
        }}
      >
        <Typography variant="body1" fontWeight="bold">
          {title}
        </Typography>
      </Box>

      {/* Right line */}
      <Divider sx={{ flexGrow: 1, borderColor: "grey.400" }} />
    </Box>
  );
};

ComponentSplitter.propTypes = {
  title: PropTypes.string.isRequired,
};

export default ComponentSplitter;
