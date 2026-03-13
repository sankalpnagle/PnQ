import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Qc1All = ({ qc1done, setQc1done, classes, qc1Array, isDisabled }) => {
  const handleQc1done = (event) => {
    setQc1done(event.target.value);
  };
  return (
    <FormControl sx={{ width: "100%" }} size="small">
      <InputLabel
        id="demo-simple-select-label"
        sx={{
          fontSize: "0.9em",
          fontWeight: 100,
        }}
      >
        Qc1 Done
      </InputLabel>
      <Select
        labelId="demo-simple-select-label"
        id="demo-simple-select"
        label="Qc1 Done"
        value={qc1done}
        onChange={handleQc1done}
        className={classes.dropDowns}
        disabled={isDisabled}
        sx={{ fontSize: "0.9em" }}
        size="small"
      >
        <MenuItem value="" sx={{ fontSize: "0.9em" }}>
          <em>None</em>
        </MenuItem>
        {qc1Array.map((item) => (
          <MenuItem key={item.id} value={item.value} sx={{ fontSize: "0.9em" }}>
            {item.option}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
Qc1All.propTypes = {
  qc1done: PropTypes.any.isRequired,
  setQc1done: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  qc1Array: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      value: PropTypes.any.isRequired,
      option: PropTypes.string.isRequired,
    })
  ).isRequired,
  isDisabled: PropTypes.bool,
};
export default Qc1All;
