import PropTypes from "prop-types";
import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";

const BaseMultiSelect = ({ label, identities, mapList, width, ...props }) => {
  return (
    <FormControl size="small" fullWidth sx={{ width }} {...props}>
      <InputLabel>{label}</InputLabel>
      <Select
        labelId={label}
        label={label}
        multiple
        value={props.value}
        onChange={props.onChange}
        renderValue={(selected) =>
          mapList
            .filter((item) => selected.includes(item[identities.id]))
            .map((item) => item[identities.value])
            .join(", ")
        }
        MenuProps={{
          PaperProps: {
            style: { maxHeight: 250 },
          },
        }}
        {...props}
      >
        {mapList.map((l) => (
          <MenuItem value={l[identities.id]} key={l[identities.id]}>
            {l[identities.value]}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

BaseMultiSelect.propTypes = {
  label: PropTypes.string,
  identities: PropTypes.shape({
    id: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
  }),
  mapList: PropTypes.arrayOf(PropTypes.object),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  value: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  ),
  onChange: PropTypes.func,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
};

BaseMultiSelect.defaultProps = {
  label: "Select Options",
  identities: { id: "id", value: "name" },
  mapList: [],
  width: "100%",
  value: [],
  onChange: () => {},
  required: false,
  disabled: false,
};

export default BaseMultiSelect;
