import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import { Add, Search } from "@mui/icons-material";
import SlicingModal from "./SlicingModal";
import { getSlicingData } from "./actions/getSlicingData";
import toast from "react-hot-toast";
import PrintViewModal from "./print-comp/PrintViewModal";
import OnlineViewModal from "./online-comp/OnlineViewModal";

const SearchFilters = (props) => {
  const {
    companiesArray = [],
    languageArray = [],
    subjectArray = [],
    setGridData,
    loading,
    setLoading,
    value,
    fetchAfterSave,
    setFetchAfterSave,
  } = props;
  const [open, setOpen] = useState(false);

  const [selectedCompany, setSelectedCompany] = useState("");
  const handleSearchData = async () => {
    const response = await getSlicingData(
      value,
      selectedCompany,
      setLoading,
      setFetchAfterSave
    );
    if (response.length) {
      setGridData(response);
    } else {
      toast("No data found");
      setGridData([]);
    }
  };

  useEffect(() => {
    if (fetchAfterSave) {
      handleSearchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchAfterSave]);

  return (
    <Box sx={{ display: "flex", gap: 1, mt: 1, py: 0.5 }} component={Paper}>
      <Typography component={"div"} width={250}>
        <CustomSingleSelect
          dropdownToggleWidth={250}
          dropdownWidth={300}
          keyId="companyId"
          keyName="companyName"
          options={companiesArray}
          setSelectedItem={setSelectedCompany}
          selectedItem={selectedCompany}
          title=" Source company"
          height={35}
          isRequired
        />
      </Typography>
      <Button
        variant="contained"
        size="small"
        startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
        onClick={handleSearchData}
        disabled={loading}
      >
        Search
      </Button>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Add />}
        onClick={() => setOpen(true)}
      >
        Add
      </Button>
      <SlicingModal
        open={open}
        onClose={() => setOpen(false)}
        onSave={() => {
          console.log("Saved!");
          setOpen(false);
        }}
        title="Custom Modal Title"
      >
        {value === "print" ? (
          <PrintViewModal
            open={open}
            setOpen={setOpen}
            companiesArray={companiesArray}
            languageArray={languageArray}
            subjectArray={subjectArray}
            setFetchAfterSave={setFetchAfterSave}
            sliceData={{}}
            variant="add"
          />
        ) : (
          <OnlineViewModal
            open={open}
            setOpen={setOpen}
            companiesArray={companiesArray}
            languageArray={languageArray}
            subjectArray={subjectArray}
            setFetchAfterSave={setFetchAfterSave}
            sliceData={{}}
            variant="add"
          />
        )}
      </SlicingModal>
    </Box>
  );
};

SearchFilters.propTypes = {
  companiesArray: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      companyName: PropTypes.string.isRequired,
    })
  ).isRequired,
  languageArray: PropTypes.arrayOf(PropTypes.string).isRequired,
  subjectArray: PropTypes.arrayOf(PropTypes.string).isRequired,
  setGridData: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  setLoading: PropTypes.func.isRequired,
  value: PropTypes.string.isRequired,
  fetchAfterSave: PropTypes.bool.isRequired,
  setFetchAfterSave: PropTypes.func.isRequired,
};
export default SearchFilters;
