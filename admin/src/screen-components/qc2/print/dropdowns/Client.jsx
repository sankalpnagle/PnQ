import {
  Autocomplete,
  TextField,
  styled,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { memo } from "react";
import useFetchMongoData from "../../../../hooks/useFetchMongoData";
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
const Client = ({ label, setClient, client, width, setCompanies }) => {
  const { data } = useFetchMongoData(`common/clientList/`);
  const options = data?.responseData?.data || [];

  const classes = useStyles();
  const handleSelectChange = (event, newValue) => {
    setClient(newValue?.clientId || null);
    setCompanies([]);
  };

  const CustomAutocomplete = styled(Autocomplete)({
    width: width,
  });

  const selectedOption =
    (options && options.find((option) => option.clientId === client)) || null;
  return (
    <CustomAutocomplete
      className={classes.autocomplete}
      options={options || []}
      getOptionLabel={(option) => option.clientName}
      renderValue={(selected) => selected.join(", ")}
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
Client.propTypes = {
  label: PropTypes.string.isRequired,
  setClient: PropTypes.func.isRequired,
  client: PropTypes.string,
  width: PropTypes.number,
  setCompanies: PropTypes.func,
};
export default memo(Client);
