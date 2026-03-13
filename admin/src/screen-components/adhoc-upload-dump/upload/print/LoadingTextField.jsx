import { CircularProgress, TextField } from "@mui/material";
import PropTypes from "prop-types";

const LoadingTextField = ({ loading, value }) => {
  return (
    <TextField
      size="small"
      fullWidth
      label="City"
      required
      InputProps={{
        readOnly: true,
        endAdornment: () => <>{loading && <CircularProgress size={"1em"} />}</>,
      }}
      value={value}
      sx={{
        "& .MuiOutlinedInput-root": {
          borderRadius: "6px",
        },
      }}
    />
  );
};

LoadingTextField.propTypes = {
  loading: PropTypes.bool,
  value: PropTypes.any,
};
export default LoadingTextField;
