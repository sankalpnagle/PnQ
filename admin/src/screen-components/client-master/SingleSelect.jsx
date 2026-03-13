import PropTypes from "prop-types";
import { FormControl, InputLabel, Select, MenuItem } from "@mui/material";

const SingleSelectDropdown = ({
  inputLabel,
  options,
  value,
  onChange,
  fullWidth = true,
  size = "small",
  label,
  id,
  disabled = false,
  menuUp = false,
}) => {
  return (
    <FormControl fullWidth={fullWidth} size={size} disabled={disabled}>
      <InputLabel>{inputLabel}</InputLabel>
      <Select
        value={value}
        onChange={onChange}
        label={inputLabel}
        fullWidth
        disabled={disabled}
        MenuProps={{
          style: { height: 300 },
          ...(menuUp && {
            anchorOrigin: { vertical: "top", horizontal: "left" },
            transformOrigin: { vertical: "bottom", horizontal: "left" },
          }),
        }}
      >
        <MenuItem value=""></MenuItem>
        {options.map((option) => (
          <MenuItem
            key={option[id]}
            value={option[id]}
            sx={{ fontSize: "0.9em" }}
          >
            {option[label]}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

SingleSelectDropdown.propTypes = {
  label: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.string,
    }),
  ).isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  fullWidth: PropTypes.bool,
  size: PropTypes.oneOf(["small", "medium"]),
  inputLabel: PropTypes.string,
  id: PropTypes.string,
  disabled: PropTypes.bool,
};

export default SingleSelectDropdown;
