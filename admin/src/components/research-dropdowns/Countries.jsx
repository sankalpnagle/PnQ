import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Countries = ({
  country,
  setCountry,
  classes,
  filteredCountries,
  isDisabled,
}) => {
  return (
    <FormControl size="small" sx={{ width: "100%" }}>
      <InputLabel id="country-select" sx={{ fontSize: "0.9em" }}>
        Country
      </InputLabel>
      <Select
        labelId="country-select"
        label="Country"
        multiple
        value={country}
        onChange={(e) => setCountry(e.target.value)}
        disabled={isDisabled}
        className={classes.dropDowns}
        size="small"
        MenuProps={{ PaperProps: { style: { height: 200 } } }}
        sx={{ fontSize: "0.9em" }}
        renderValue={(selected) => {
          if (selected.length === 0) {
            return <em>Countries</em>;
          }
          return selected.join(", ");
        }}
      >
        {filteredCountries.map((country) => (
          <MenuItem key={country} value={country} sx={{ fontSize: "0.9em" }}>
            {country}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

Countries.propTypes = {
  country: PropTypes.arrayOf(PropTypes.string).isRequired,
  setCountry: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  filteredCountries: PropTypes.arrayOf(PropTypes.string).isRequired,
  isDisabled: PropTypes.bool,
};
export default Countries;
