import { Avatar, Box, Typography } from "@mui/material";
import PropTypes from "prop-types";

const ClientNameDisplay = ({ row }) => {
  const name = row?.clientName || "";
  const firstLetter = name.charAt(0).toUpperCase();

  return (
    <Box display="flex" alignItems="center" gap={1} mx={0.5}>
      <Avatar
        sx={{
          bgcolor: "primary.main",
          width: 32,
          height: 32,
          fontSize: "1rem",
        }}
      >
        {firstLetter}
      </Avatar>
      <Typography
        component="h2"
        fontSize="1em"
        fontWeight={500}
        color="text.primary"
        sx={{
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </Typography>
    </Box>
  );
};

ClientNameDisplay.propTypes = {
  row: PropTypes.object.isRequired,
};

export default ClientNameDisplay;
