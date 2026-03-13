import { Button } from "@mui/material";
import PropTypes from "prop-types";

const GridButton = ({ title, ...rest }) => {
  return (
    <Button
      size="small"
      {...rest}
      variant="contained"
      sx={{ mr: 2, height: 26 }}
    >
      {title}
    </Button>
  );
};

GridButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
};

export default GridButton;
