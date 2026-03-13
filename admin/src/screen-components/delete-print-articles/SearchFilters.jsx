import PropTypes from "prop-types";
import { useState } from "react";
import { Button, Box, CircularProgress, Paper, TextField } from "@mui/material";

// * api/components
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
// * api
import { getQc1TableDataOrCompanyWiseData } from "../../api/qc1/print/print";
// * utils
import { handleApiResponse } from "../../utils/responseHandler";
// * constants
import { formattedDate, formattedNextDay } from "../../constants/dates";
// * hooks
import useDropdowns from "../../hooks/useDropdowns";
import { snack } from "../../@core/providers/SnackProvider";
import { formatMediaDate } from "../../utils/formatMediaDate";

const SearchFilters = ({ setData, loading, setLoading }) => {
  const baseFields = {
    uploadFromDate: formattedDate,
    uploadToDate: formattedNextDay,
    publicationGroup: "",
    publication: "",
    pageNumber: null,
  };
  const [formFields, setFormFields] = useState({ ...baseFields });

  // hook
  const { pubGroupArray, publicationArray } = useDropdowns(
    formFields.publicationGroup
  );

  const updateField = (field, value) => {
    setFormFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    try {
      const {
        uploadFromDate,
        uploadToDate,
        publicationGroup,
        publication,
        pageNumber,
      } = formFields;
      if (!uploadFromDate || !uploadToDate) {
        snack.error("Please select upload date range.");
        return;
      }
      setLoading(true);
      const params = {
        uploadFromDate: formatMediaDate(uploadFromDate, "online"),
        uploadToDate: formatMediaDate(uploadToDate, "online"),
      };
      if (publicationGroup) {
        params.pubGroupId = publicationGroup;
      }
      if (publication) {
        params.publicationId = publication;
      }
      if (pageNumber) {
        params.pageNumber = pageNumber;
      }
      const response = await getQc1TableDataOrCompanyWiseData(params, false);
      handleApiResponse(response, setData);
    } catch (error) {
      snack.error("Error while fetching.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormFields({
      ...baseFields,
    });
  };
  return (
    <Paper variant="outlined" sx={{ my: 1, p: 1 }}>
      <Box
        component={"form"}
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          pt: 1,
          gap: 1,
        }}
        onSubmit={handleFormSubmit}
      >
        <BaseDatePicker
          label="Upload Start"
          onChange={(value) => updateField("uploadFromDate", value)}
          value={formFields.uploadFromDate}
          size="small"
          required
        />
        <BaseDatePicker
          label="Upload End"
          onChange={(value) => updateField("uploadToDate", value)}
          value={formFields.uploadToDate}
          size="small"
          required
        />
        <Box>
          <CustomSingleSelect
            keyId="pubGroupId"
            keyName="pubGroupName"
            options={pubGroupArray}
            title="Publication Group"
            height={38}
            dropdownToggleWidth={250}
            dropdownWidth={250}
            isRequired
            selectedItem={formFields.publicationGroup}
            setSelectedItem={(value) => updateField("publicationGroup", value)}
          />
        </Box>
        <Box>
          <CustomSingleSelect
            keyId="publicationId"
            keyName="publicationName"
            options={publicationArray}
            title="Publication Name"
            height={38}
            dropdownToggleWidth={250}
            dropdownWidth={250}
            isRequired
            selectedItem={formFields.publication}
            setSelectedItem={(value) => updateField("publication", value)}
          />
        </Box>
        <TextField
          type="number"
          size="small"
          label="Page"
          value={formFields.pageNumber || ""}
          onChange={(e) => updateField("pageNumber", e.target.value || null)}
        />
        <Button size="small" variant="outlined" onClick={handleReset}>
          Reset
        </Button>
        <Button
          size="small"
          variant="outlined"
          type="submit"
          sx={{ display: "flex", alignItems: "center", gap: 2 }}
        >
          {loading && <CircularProgress size={"1em"} />}
          Search
        </Button>
      </Box>
    </Paper>
  );
};

SearchFilters.propTypes = {
  setData: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  setLoading: PropTypes.func.isRequired,
};

export default SearchFilters;
