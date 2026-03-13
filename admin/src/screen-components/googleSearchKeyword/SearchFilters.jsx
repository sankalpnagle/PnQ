import PropTypes from "prop-types";
import { Box, Button, CircularProgress, Paper, TextField } from "@mui/material";
import { Fragment, useState } from "react";
import { Add, Clear, Search } from "@mui/icons-material";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import useDropdowns from "../../hooks/useDropdowns";
import { getAllGoogleSearchKeywords } from "../../api/googleSearchKeyword/googleSearchKeyword";
import { snack } from "../../@core/providers/SnackProvider";
import AddEditDialog from "./AddEditDialog";

const SearchFilters = ({ loading, setLoading, setData }) => {
  const [keyword, setKeyword] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [open, setOpen] = useState(false);

  const { companyArray } = useDropdowns();

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const params = {};
      if (keyword) params.keyword = keyword;
      if (selectedCompany) params.companyId = selectedCompany;

      const response = await getAllGoogleSearchKeywords(params);
      const data = response?.responseData?.data || [];
      setData(data);

      // Show response message in toast
      const message = response?.responseData?.message || response?.message;
      if (message) {
        snack.success(message);
      }
    } catch (error) {
      const errorMessage = error?.response?.data?.message || error?.response?.data?.responseData?.message || "Something went wrong.";
      snack.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setKeyword("");
    setSelectedCompany("");
    setData([]);
  };

  return (
    <Fragment>
      <Box component={"form"} onSubmit={handleFormSubmit}>
        <Box
          component={Paper}
          variant="outlined"
          sx={{
            display: "flex",
            alignItems: "center",
            px: 0.5,
            py: 1,
            gap: 1,
            mt: 1,
            flexWrap: "wrap",
          }}
        >
          <TextField
            size="small"
            label="Keyword"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            sx={{ width: 250 }}
          />

          <Box width={300}>
            <CustomSingleSelect
              dropdownToggleWidth={300}
              dropdownWidth={300}
              keyId="companyId"
              keyName="companyName"
              options={companyArray}
              setSelectedItem={setSelectedCompany}
              selectedItem={selectedCompany}
              title="Company"
              height={35}
            />
          </Box>

          <Button
            variant="outlined"
            size="small"
            type="submit"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
            disabled={loading}
          >
            Search
          </Button>
          <Button
            variant="outlined"
            size="small"
            color="error"
            startIcon={<Clear />}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setOpen(true)}
            startIcon={<Add />}
          >
            Add
          </Button>
        </Box>
      </Box>
      <AddEditDialog
        open={open}
        handleClose={() => setOpen(false)}
        fromWhere="Add"
        setData={setData}
      />
    </Fragment>
  );
};

SearchFilters.propTypes = {
  loading: PropTypes.bool.isRequired,
  setLoading: PropTypes.func.isRequired,
  setData: PropTypes.func.isRequired,
};

export default SearchFilters;
