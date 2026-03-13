import PropTypes from "prop-types";
import { Button, Tooltip, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

const ActionHeader = (props) => {
  const {
    clearTooltip,
    onClear = () => {},
    saveTooltip,
    onCheck = () => {},
  } = props;

  return (
    <Typography component={"div"} m={1} textAlign={"end"}>
      <Tooltip title={clearTooltip}>
        <Button
          size="small"
          variant="outlined"
          sx={{ mr: 1 }}
          onClick={onClear}
        >
          <CloseIcon />
        </Button>
      </Tooltip>

      <Tooltip title={saveTooltip}>
        <Button size="small" variant="outlined" onClick={onCheck}>
          <CheckIcon />
        </Button>
      </Tooltip>
    </Typography>
  );
};

ActionHeader.propTypes = {
  clearTooltip: PropTypes.string.isRequired,
  saveTooltip: PropTypes.string.isRequired,
  onClear: PropTypes.func,
  onCheck: PropTypes.func,
};

export default ActionHeader;
