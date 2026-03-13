import {
  Autocomplete,
  TextField,
  styled,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { memo } from "react";

const useStyles = makeStyles(() => ({
  autocomplete: {
    "& .MuiAutocomplete-inputRoot[class*='MuiInput-root']": {
      display: "flex",
      alignItems: "center",
    },
    "& .MuiInputLabel-root": {
      fontSize: "0.8em",
      transform: "none",
    },
  },
  smallerText: {
    fontSize: "0.9em",
    "& input::placeholder": {
      fontSize: "11px",
      color: "var(--foreground)",
      fontStyle: "italic",
      opacity: 0.7,
      letterSpacing: "1.1px",
    },
  },
}));

const Publication = ({
  options,
  label,
  setSelectedValue,
  selectedValue,
  width,
}) => {
  const classes = useStyles();

  const handleSelectChange = (event, newValue) => {
    setSelectedValue(newValue || null);
  };

  const CustomAutocomplete = styled(Autocomplete)({
    width: width,
  });

  const selectedOption =
    (options &&
      options.find(
        (option) => option.publicationname === selectedValue?.publicationname
      )) ||
    null;

  return (
    <CustomAutocomplete
      className={classes.autocomplete}
      options={options || []}
      getOptionLabel={(option) => option.publicationname}
      renderValue={(selected) => selected.join(", ")}
      disableClearable
      ListboxProps={{ style: { maxHeight: 200, fontSize: "0.8em" } }}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="outlined"
          placeholder={label}
          size="small"
          margin="normal"
          className={classes.smallerText}
          InputProps={{
            ...params.InputProps,
            style: {
              height: 25,
              fontSize: "0.8em",
              padding: "0 5px 0 0",
              margin: 0,
              color: "var(--foreground)",
              textAlign: "center",
              "& input::placeholder": {
                color: "var(--error)",
                fontSize: "1em",
              },
            },
          }}
        />
      )}
      value={selectedOption}
      onChange={handleSelectChange}
    />
  );
};

export default memo(Publication);

Publication.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      publicationid: PropTypes.string.isRequired,
      publicationname: PropTypes.string.isRequired,
    })
  ).isRequired,
  label: PropTypes.string.isRequired,
  setSelectedValue: PropTypes.func.isRequired,
  selectedValue: PropTypes.shape({
    publicationid: PropTypes.string,
    publicationname: PropTypes.string,
  }),
  width: PropTypes.number.isRequired,
};
