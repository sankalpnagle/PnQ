import PropTypes from "prop-types";
import { Paper, Box, Button, CircularProgress } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import useDropdowns from "../../hooks/useDropdowns";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import { istToUtcISO } from "./helpers";

const CityWiseSearchFilters = ({
  formFields,
  setFormFields,
  selectedCities,
  setSelectedCities,
  refetch,
  loading,
}) => {
  const { cityArray } = useDropdowns();

  const handleSubmit = (e) => {
    e.preventDefault();
    refetch();
  };

  return (
    <Paper variant="outlined" sx={{ p: 1.5 }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        display="flex"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
      >
        <BaseDatePicker
          required
          value={formFields.startDate}
          onChange={(value) =>
            setFormFields((prev) => ({ ...prev, startDate: value }))
          }
          label="Start Date"
          showTime={false}
        />

        <BaseDatePicker
          required
          value={formFields.endDate}
          onChange={(value) =>
            setFormFields((prev) => ({ ...prev, endDate: value }))
          }
          label="End Date"
          showTime={false}
        />

        <Box>
          <CustomMultiSelect
            keyId="cityId"
            keyName="cityName"
            options={cityArray}
            title="Cities"
            selectedItems={selectedCities}
            setSelectedItems={setSelectedCities}
            dropdownToggleWidth={250}
            height={35}
          />
        </Box>

        <Button
          size="small"
          type="submit"
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} /> : <SearchIcon />}
        >
          {loading ? "Searching..." : "Search"}
        </Button>
      </Box>
    </Paper>
  );
};

CityWiseSearchFilters.propTypes = {
  formFields: PropTypes.shape({
    startDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
    endDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
  }).isRequired,
  setFormFields: PropTypes.func.isRequired,
  selectedCities: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedCities: PropTypes.func.isRequired,
  refetch: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
};

export default CityWiseSearchFilters;
