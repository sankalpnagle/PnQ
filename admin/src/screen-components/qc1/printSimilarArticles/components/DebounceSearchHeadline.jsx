import {
  TextField,
  CircularProgress,
  InputAdornment,
  IconButton,
  Autocomplete,
} from "@mui/material";
import { useState, useEffect, useCallback } from "react";
import debounce from "lodash/debounce";
import { arrayToString } from "../../../../utils/arrayToString";
import { GridClearIcon } from "@mui/x-data-grid";
import axiosInstance from "../../../../../axiosConfig";
import PropTypes from "prop-types";

const DebounceSearchHeadline = ({
  fromDate,
  toDate,
  selectedClient,
  selectedCompanies,
  setSelectedFetchedHeadline,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [resultData, setResultData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Function to fetch data from API
  const fetchData = async (term) => {
    if (!term) {
      setResultData([]);
      return;
    }
    setLoading(true);
    try {
      const params = {
        headline: term,
        fromDate,
        toDate,
      };
      if (selectedClient) {
        params.clientId = selectedClient;
      }
      if (selectedCompanies.length) {
        params.companyId = arrayToString(selectedCompanies);
      }
      const response = await axiosInstance.get(
        `/printOnlineSimilar/fetchHeadlines`,
        {
          params,
        }
      );
      if (response.data.responseData.statusCode === 1) {
        setResultData(response.data.responseData.data || []);
      }
    } catch (error) {
      console.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const debouncedFetchData = useCallback(debounce(fetchData, 500), [
    fromDate,
    toDate,
    selectedClient,
    selectedCompanies,
  ]);

  useEffect(() => {
    if (searchTerm) {
      debouncedFetchData(searchTerm);
    } else {
      setResultData([]);
    }
  }, [searchTerm, debouncedFetchData]);

  const handleClear = () => {
    setSearchTerm("");
    setSelectedFetchedHeadline("");
    setResultData([]); // Clear results on reset
  };

  return (
    <Autocomplete
      freeSolo
      options={resultData || []}
      inputValue={searchTerm}
      onInputChange={(event, newInputValue) => {
        setSearchTerm(newInputValue);
      }}
      onChange={(event, newValue) => {
        setSelectedFetchedHeadline(newValue || "");
      }}
      sx={{ width: 300 }}
      fullWidth
      renderInput={(params) => (
        <TextField
          {...params}
          size="small"
          fullWidth
          InputProps={{
            ...params.InputProps,
            style: {
              fontSize: "0.9em",
            },
            endAdornment: (
              <InputAdornment position="end">
                {loading ? (
                  <CircularProgress size={20} />
                ) : (
                  <IconButton
                    aria-label="clear search"
                    onClick={handleClear}
                    edge="end"
                    size="small"
                  >
                    <GridClearIcon />
                  </IconButton>
                )}
              </InputAdornment>
            ),
          }}
          label="Search headlines..."
          variant="outlined"
          sx={{ position: "relative" }}
          InputLabelProps={{ style: { fontSize: "0.9em" } }}
        />
      )}
    />
  );
};

DebounceSearchHeadline.propTypes = {
  fromDate: PropTypes.string.isRequired,
  toDate: PropTypes.string.isRequired,
  selectedClient: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  selectedCompanies: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.number),
  ]).isRequired,

  setSelectedFetchedHeadline: PropTypes.func,
};

export default DebounceSearchHeadline;
