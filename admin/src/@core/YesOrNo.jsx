import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";

const useStyle = makeStyles(() => ({
  dropDowns: {
    fontSize: "0.9em",
  },
  inputLabel: {
    fontSize: "0.9em",
  },
}));

const YesOrNo = ({
  value,
  setValue,
  width,
  mapValue = [],
  placeholder,
  isYN,
  keyId,
  keyName,
  required,
}) => {
  const classes = useStyle();
  const handleValueChange = (event) => {
    setValue(event.target.value);
  };
  const formControlStyle = {
    width: width ? `${width}px` : "100%",
  };
  const menuProps = {
    PaperProps: {
      style: {
        maxHeight: 200,
      },
    },
  };
  return (
    <FormControl
      style={formControlStyle}
      size="small"
      fullWidth
      required={required}
    >
      <InputLabel
        id={`${placeholder}-label`}
        sx={{
          fontSize: "0.9em",
          fontWeight: "100",
          pr: 0.5,
        }}
      >
        {placeholder}
      </InputLabel>
      <Select
        value={value}
        onChange={handleValueChange}
        className={classes.dropDowns}
        fullWidth
        labelId={`${placeholder}-label`}
        id={placeholder}
        label={placeholder}
        sx={{ fontSize: "0.9em" }}
        size="small"
        MenuProps={menuProps}
        required={required}
      >
        <MenuItem value="" sx={{ fontSize: "0.9em" }}>
          <em>None</em>
        </MenuItem>
        {mapValue.map((item, index) => {
          const key = isYN ? item?.[keyId] ?? index : item ?? index;
          const value = isYN ? item?.[keyId] : item;
          const label = isYN ? item?.[keyName] : item;

          return (
            <MenuItem key={key} value={value} sx={{ fontSize: "0.9em" }}>
              {label}
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );
};
YesOrNo.propTypes = {
  value: PropTypes.any,
  setValue: PropTypes.func.isRequired,
  mapValue: PropTypes.array,
  width: PropTypes.number,
  placeholder: PropTypes.string.isRequired,
  isYN: PropTypes.bool,
  keyId: PropTypes.any,
  keyName: PropTypes.string,
  required: PropTypes.bool,
};
export default YesOrNo;
