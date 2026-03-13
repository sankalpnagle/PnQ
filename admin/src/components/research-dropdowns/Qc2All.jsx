import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Qc2All = ({ qc2done, setQc2done, classes, qc2Array }) => {
  const handleQc2done = (event) => {
    setQc2done(event.target.value);
  };
  return (
    <FormControl size="small" fullWidth>
      <InputLabel
        id="demo-simple-select-label"
        sx={{
          fontSize: "0.9em",
          fontWeight: 100,
        }}
      >
        Qc2 Done
      </InputLabel>
      <Select
        labelId="demo-simple-select-label"
        label="Qc2 Done"
        value={qc2done}
        onChange={handleQc2done}
        className={classes.dropDowns}
        sx={{ fontSize: "0.9em" }}
        size="small"
      >
        <MenuItem value="">
          <em>None</em>
        </MenuItem>
        {qc2Array.map((item) => (
          <MenuItem key={item.id} value={item.value} sx={{ fontSize: "0.9em" }}>
            {item.option}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
Qc2All.propTypes = {
  qc2done: PropTypes.any.isRequired,
  setQc2done: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  qc2Array: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      value: PropTypes.any.isRequired,
      option: PropTypes.string.isRequired,
    })
  ).isRequired,
};
export default Qc2All;
