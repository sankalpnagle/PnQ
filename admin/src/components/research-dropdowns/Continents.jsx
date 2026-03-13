import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Continents = ({
  continent,
  countriesByContinent,
  setContinent,
  setFilteredCountries,
  continents,
  classes,
  isDisabled,
}) => {
  const handleContinentChange = (event) => {
    const {
      target: { value },
    } = event;
    const selectedContinent =
      typeof value === "string" ? value.split(", ") : value;

    const selectedCountries = countriesByContinent
      .filter((item) => selectedContinent.includes(item.continent))
      .map((item) => item.countries)
      .flat();

    setContinent(selectedContinent);
    setFilteredCountries(selectedCountries);
  };
  return (
    <FormControl size="small" sx={{ width: "100%" }}>
      <InputLabel id="continent-select" sx={{ fontSize: "0.9em" }}>
        Continent
      </InputLabel>
      <Select
        labelId="continent-select"
        label="Continent"
        multiple
        value={continent}
        onChange={handleContinentChange}
        disabled={isDisabled}
        inputProps={{ "aria-label": "Without label" }}
        sx={{ fontSize: "0.8em" }}
        size="small"
        renderValue={(selected) => {
          if (selected.length === 0) {
            return <em>Continents</em>;
          }
          return selected.join(", ");
        }}
        className={classes.dropDowns}
      >
        {continents.map((continent) => (
          <MenuItem
            key={continent}
            value={continent}
            sx={{ fontSize: "0.8em" }}
          >
            {continent}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
Continents.propTypes = {
  continent: PropTypes.arrayOf(PropTypes.string).isRequired,
  countriesByContinent: PropTypes.arrayOf(
    PropTypes.shape({
      continent: PropTypes.string.isRequired,
      countries: PropTypes.arrayOf(PropTypes.string).isRequired,
    })
  ).isRequired,
  setContinent: PropTypes.func.isRequired,
  setFilteredCountries: PropTypes.func.isRequired,
  continents: PropTypes.arrayOf(PropTypes.string).isRequired,
  classes: PropTypes.object.isRequired,
  isDisabled: PropTypes.bool,
};
export default Continents;
