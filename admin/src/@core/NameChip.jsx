import PropTypes from "prop-types";
import { Chip, Avatar } from "@mui/material";

const NameChip = ({ name }) => {
  return (
    <Chip
      size="small"
      avatar={<Avatar>{name ? name[0].toUpperCase() : "?"}</Avatar>}
      label={<span style={{ padding: "0px 5px" }}>{name || ""}</span>}
      sx={{
        maxWidth: "none",
        ".MuiChip-label": {
          overflow: "visible",
          textOverflow: "unset",
          whiteSpace: "nowrap",
          px: 1,
        },
      }}
    />
  );
};

NameChip.propTypes = {
  name: PropTypes.string,
};

NameChip.defaultProps = {
  name: "",
};

export default NameChip;
