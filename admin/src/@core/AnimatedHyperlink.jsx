import { Button } from "@mui/material";
import { FaExternalLinkAlt } from "react-icons/fa";
import PropTypes from "prop-types";
import { BACKGROUND_COLORS } from "../constants/colors";

const AnimatedLinkButton = ({ link }) => {
  return (
    <Button
      href={link}
      target="_blank"
      rel="noreferrer"
      variant="outlined"
      size="small"
      sx={{
        height: 25,
        fontFamily: "nunito",
        fontSize: "0.8em",
        "&:hover": {
          backgroundColor: "primary.main",
          color: BACKGROUND_COLORS.white,
        },
      }}
    >
      Click to view article
      <FaExternalLinkAlt
        style={{
          fontSize: "1em",
          marginLeft: "8px",
          marginBottom: "3px",
        }}
      />
    </Button>
  );
};

AnimatedLinkButton.propTypes = {
  link: PropTypes.string.isRequired,
};

export default AnimatedLinkButton;
