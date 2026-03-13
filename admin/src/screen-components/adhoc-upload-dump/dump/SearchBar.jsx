import PropTypes from "prop-types";
import { Box, Button, CircularProgress, Paper } from "@mui/material";
import { useState } from "react";
import BaseDatePicker from "../../../@core/MUI-Core/BaseDatePicker";
import { Search } from "@mui/icons-material";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import toast from "react-hot-toast";
import { getDumpData } from "../../../api/adhocUploadDump/dump/dump";

const SearchBar = ({ setData, loading, setLoading, mediaType }) => {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const [formFields, setFormFields] = useState({
    startDate: formatMediaDate(today, "print"),
    endDate: formatMediaDate(tomorrow, "print"),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const params = {
        fromDate: formatMediaDate(formFields.startDate, "print"),
        toDate: formatMediaDate(formFields.endDate, "print"),
      };
      let endpoint =
        mediaType === "print" ? "adhocPrintDump" : "/adhocOnlineDump";
      const response = await getDumpData(endpoint, params);
      setData(response);
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper variant="outlined">
      <Box
        component={"form"}
        onSubmit={handleSubmit}
        className="flex-box"
        gap={1}
        p={1}
      >
        <BaseDatePicker
          label={"Start Date"}
          value={formFields.startDate}
          onChange={(startDate) =>
            setFormFields((prev) => ({ ...prev, startDate }))
          }
        />
        <BaseDatePicker
          label={"End Date"}
          value={formFields.endDate}
          onChange={(endDate) =>
            setFormFields((prev) => ({ ...prev, endDate }))
          }
        />
        <Button
          type="submit"
          startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
          variant="contained"
          disabled={loading}
        >
          Search
        </Button>
      </Box>
    </Paper>
  );
};

SearchBar.propTypes = {
  setData: PropTypes.func,
  loading: PropTypes.bool,
  setLoading: PropTypes.func,
  mediaType: PropTypes.string,
};
export default SearchBar;
