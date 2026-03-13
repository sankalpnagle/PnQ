import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Datetype = ({ dateType, setDateType, classes, dateTypes }) => {
  const handleDateTypeChange = (event) => {
    setDateType(event.target.value);
  };
  return (
    <FormControl size="small" sx={{ width: "100%" }}>
      <InputLabel id="dateType-select" sx={{ fontSize: "0.9em" }}>
        Date Type
      </InputLabel>
      <Select
        labelId="dateType-select"
        label="Date Type"
        value={dateType}
        onChange={handleDateTypeChange}
        className={classes.dropDowns}
        sx={{ fontSize: "0.8em" }}
        size="small"
      >
        <MenuItem value="" sx={{ fontSize: "0.9em" }}>
          <em>None</em>
        </MenuItem>
        {dateTypes.map((dateType) => (
          <MenuItem
            key={dateType.id}
            value={dateType.value}
            sx={{ fontSize: "0.9em" }}
          >
            {dateType.title}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
Datetype.propTypes = {
  dateType: PropTypes.string.isRequired,
  setDateType: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  dateTypes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      value: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
    })
  ).isRequired,
};
export default Datetype;
