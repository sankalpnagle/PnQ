// components/DateTimeField.jsx
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { parseISO, isValid } from "date-fns";
import PropTypes from "prop-types";

const BaseDatePicker = ({
  label,
  value,
  onChange,
  size = "small",
  showTime = true,
  sx = {},
  maxDate,
  minDate,
  ...props
}) => {
  const parsedValue =
    typeof value === "string" && isValid(parseISO(value))
      ? parseISO(value)
      : null;

  const PickerComponent = showTime ? DateTimePicker : DatePicker;
  const format = showTime ? "dd/MM/yyyy HH:mm" : "dd/MM/yyyy";

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <PickerComponent
        enableAccessibleFieldDOMStructure={false}
        label={label}
        value={parsedValue}
        onChange={(newValue) => {
          if (!newValue) return onChange("");
          if (!showTime) {
            const stripped = new Date(
              newValue.getFullYear(),
              newValue.getMonth(),
              newValue.getDate()
            );
            return onChange(stripped.toISOString());
          }
          return onChange(newValue.toISOString());
        }}
        format={format}
        maxDate={maxDate}
        minDate={minDate}
        slotProps={{
          textField: {
            size,
            sx,
            ...props,
          },
          field: {
            clearable: true,
          },
        }}
      />
    </LocalizationProvider>
  );
};

BaseDatePicker.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  size: PropTypes.oneOf(["small", "medium"]),
  sx: PropTypes.object,
  showTime: PropTypes.bool,
  maxDate: PropTypes.instanceOf(Date),
  minDate: PropTypes.instanceOf(Date),
};

export default BaseDatePicker;
