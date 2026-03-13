import PropTypes from "prop-types";
import { Box, Button, Paper } from "@mui/material";
import YesOrNo from "../../@core/YesOrNo";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import useDropdowns from "../../hooks/useDropdowns";
import CustomMultiSelect from "../../@core/CustomMultiSelect";

const SearchFilters = ({
  formFields,
  setFormFields,
  publications,
  setPublications,
  onSearch,
  onClear,
  isLoading,
}) => {
  const { publicationArray } = useDropdowns();

  const handleChange = (key, value) => {
    setFormFields((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        mt: 1,
        p: 0.5,
        flexWrap: "wrap",
      }}
      component={Paper}
      variant="outlined"
    >
      <BaseDatePicker
        showTime={false}
        label="Start Date"
        value={formFields.fromDate}
        onChange={(value) => handleChange("fromDate", value)}
      />

      <BaseDatePicker
        showTime={false}
        label="End Date"
        value={formFields.toDate}
        onChange={(value) => handleChange("toDate", value)}
      />
      <Box>
        <CustomMultiSelect
          dropdownWidth={250}
          dropdownToggleWidth={250}
          keyId="publicationId"
          keyName="publicationName"
          options={publicationArray}
          selectedItems={publications}
          setSelectedItems={setPublications}
          title="Publication"
          height={38}
        />
      </Box>

      <YesOrNo
        mapValue={[
          { id: "Y", value: "Yes" },
          { id: "N", value: "No" },
        ]}
        isYN
        keyId="id"
        keyName="value"
        placeholder="Show Stitched"
        width={250}
        value={formFields.stitchedArticles}
        setValue={(value) => handleChange("stitchedArticles", value)}
      />

      <Button
        startIcon={<ClearIcon />}
        size="small"
        variant="outlined"
        onClick={onClear}
        disabled={isLoading}
      >
        Clear
      </Button>

      <Button
        startIcon={<SearchIcon />}
        size="small"
        variant="contained"
        onClick={onSearch}
        disabled={isLoading}
      >
        {isLoading ? "Searching..." : "Search"}
      </Button>
    </Box>
  );
};

SearchFilters.propTypes = {
  formFields: PropTypes.shape({
    fromDate: PropTypes.oneOfType([PropTypes.string, PropTypes.object])
      .isRequired,
    toDate: PropTypes.oneOfType([PropTypes.string, PropTypes.object])
      .isRequired,
    publication: PropTypes.array.isRequired,
    stitchedArticles: PropTypes.string.isRequired,
  }).isRequired,
  setFormFields: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  publications: PropTypes.array,
  setPublications: PropTypes.func,
};

export default SearchFilters;
