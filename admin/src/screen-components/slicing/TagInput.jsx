import PropTypes from "prop-types";
import { Autocomplete, TextField } from "@mui/material";

const TagInput = ({ label, placeholder, value, onChange }) => {
  return (
    <Autocomplete
      size="small"
      multiple
      freeSolo
      options={[]}
      value={value}
      onChange={(event, newValue) => onChange(newValue)}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="outlined"
          label={label}
          placeholder={placeholder}
        />
      )}
    />
  );
};

TagInput.propTypes = {
  label: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
  value: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
};

TagInput.defaultProps = {
  placeholder: "Type and press Enter",
};

export default TagInput;
