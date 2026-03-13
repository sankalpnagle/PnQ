import PropTypes from "prop-types";
import { Paper, Box, Button, CircularProgress } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import useDropdowns from "../../hooks/useDropdowns";
import CustomMultiSelect from "../../@core/CustomMultiSelect";

const SearchFilters = ({
  formFields,
  setFormFields,
  selectedCompanies,
  setSelectedCompanies,
  refetch,
  loading,
  onRun,
  running,
}) => {
  const { companyArray } = useDropdowns();

  const handleSubmit = (e) => {
    e.preventDefault();
    refetch();
  };

  const handleRun = () => {
    if (onRun) {
      onRun();
    }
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
            keyId="companyId"
            keyName="companyName"
            options={companyArray}
            title="Companies"
            selectedItems={selectedCompanies}
            setSelectedItems={setSelectedCompanies}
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

        <Button
          size="small"
          variant="outlined"
          color="success"
          disabled={
            running ||
            loading ||
            !formFields.startDate ||
            !formFields.endDate ||
            selectedCompanies.length === 0
          }
          onClick={handleRun}
          startIcon={
            running ? <CircularProgress size={16} /> : <PlayArrowIcon />
          }
        >
          {running ? "Running..." : "Run BackTrack"}
        </Button>
      </Box>
    </Paper>
  );
};

SearchFilters.propTypes = {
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
  selectedCompanies: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedCompanies: PropTypes.func.isRequired,
  refetch: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  onRun: PropTypes.func,
  running: PropTypes.bool,
};

export default SearchFilters;
