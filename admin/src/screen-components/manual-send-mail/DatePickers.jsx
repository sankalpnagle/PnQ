import { Box } from "@mui/material";
import PropTypes from "prop-types";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
const DatePickers = ({ clientDetails, setClientDetails }) => {
  return (
    <Box sx={{ display: "flex", gap: 1 }}>
      <BaseDatePicker
        label="Start Date"
        value={clientDetails.startDate}
        onChange={(value) =>
          setClientDetails({ ...clientDetails, startDate: value })
        }
      />
      <BaseDatePicker
        label="End Date"
        value={clientDetails.endDate}
        onChange={(value) =>
          setClientDetails({ ...clientDetails, endDate: value })
        }
      />
    </Box>
  );
};

DatePickers.propTypes = {
  clientDetails: PropTypes.shape({
    startDate: PropTypes.string,
    endDate: PropTypes.string,
    clientId: PropTypes.string,
    clientName: PropTypes.string,
  }).isRequired,
  setClientDetails: PropTypes.func.isRequired,
};

export default DatePickers;
