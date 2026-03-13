import PropTypes from "prop-types";
import { Autocomplete, TextField, Chip } from "@mui/material";

export default function ContactInput({
  selectedContacts,
  setSelectedContacts,
}) {
  return (
    <Autocomplete
      multiple
      freeSolo
      options={[]} // no predefined list
      value={selectedContacts}
      onChange={(event, newValue) => setSelectedContacts(newValue)}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => (
          <Chip
            variant="outlined"
            size="small"
            label={option}
            {...getTagProps({ index })} // enables delete icon & removal
            key={option + index}
          />
        ))
      }
      renderInput={(params) => (
        <TextField
          {...params}
          label="Contacts"
          placeholder="Type number and press Enter"
          InputProps={{
            ...params.InputProps,
            style: { fontSize: "0.9em" },
          }}
        />
      )}
    />
  );
}

ContactInput.propTypes = {
  selectedContacts: PropTypes.array.isRequired,
  setSelectedContacts: PropTypes.func.isRequired,
};
