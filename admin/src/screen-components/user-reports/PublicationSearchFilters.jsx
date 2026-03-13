import PropTypes from "prop-types";
import {
  Paper,
  Box,
  Button,
  FormControlLabel,
  Checkbox,
  TextField,
  CircularProgress,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import Publication from "../qc2/print/dropdowns/Publication";
import { useState, useEffect } from "react";
import { istToUtcISO } from "./helpers";
import useDropdowns from "../../hooks/useDropdowns";
import { editionTypes, pubTypes } from "../../constants/dataArray";

const PublicationSearchFilters = ({
  formFields,
  setFormFields,
  selectedPublications,
  setSelectedPublications,
  selectedPubGroups,
  setSelectedPubGroups,
  selectedPubTypes,
  setSelectedPubTypes,
  selectedEditionTypes,
  setSelectedEditionTypes,
  refetch,
  loading,
}) => {
  const [isDayChecked, setIsDayChecked] = useState(true);
  const { pubGroupArray } = useDropdowns();

  const onCheck = (e) => {
    const checked = e.target.checked;
    setIsDayChecked(checked);
    if (checked) {
      setFormFields((pre) => ({
        ...pre,
        startDate: istToUtcISO(0, 0),
        endDate: istToUtcISO(23, 59),
      }));
    } else {
      setFormFields((pre) => ({
        ...pre,
        startDate: istToUtcISO(3, 30),
        endDate: istToUtcISO(10, 30),
      }));
    }
  };

  useEffect(() => {
    setSelectedPublications([]);
  }, [selectedPubGroups, setSelectedPublications]);

  const handleSubmit = (e) => {
    e.preventDefault();
    refetch();
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        display="flex"
        alignItems="center"
        gap={1}
        flexWrap="wrap"
      >
        <BaseDatePicker
          required
          value={formFields.startDate}
          onChange={(value) =>
            setFormFields((prev) => ({ ...prev, startDate: value }))
          }
          label="Start Date"
        />

        <BaseDatePicker
          required
          value={formFields.endDate}
          onChange={(value) =>
            setFormFields((prev) => ({ ...prev, endDate: value }))
          }
          label="End Date"
        />

        <FormControlLabel
          control={<Checkbox checked={isDayChecked} />}
          label="Select Day"
          onChange={onCheck}
        />
        <Box>
          <CustomSingleSelect
            keyId="pubGroupId"
            keyName="pubGroupName"
            options={pubGroupArray}
            title="Pub Group"
            selectedItem={selectedPubGroups?.[0] || ""}
            setSelectedItem={(id) => setSelectedPubGroups(id ? [id] : [])}
            dropdownToggleWidth={250}
            dropdownWidth={250}
            height={35}
          />
        </Box>
        <Box>
          <Publication
            publicationGroup={selectedPubGroups?.[0] || ""}
            publication={selectedPublications}
            setPublication={setSelectedPublications}
            isMultiple={true}
            width={250}
            dropdownWidth={400}
          />
        </Box>
        <Box>
          <CustomMultiSelect
            keyId="value"
            keyName="title"
            options={pubTypes}
            title="Pub Type"
            selectedItems={selectedPubTypes}
            setSelectedItems={setSelectedPubTypes}
            dropdownToggleWidth={220}
            height={35}
          />
        </Box>
        <Box>
          <CustomMultiSelect
            keyId="id"
            keyName="name"
            options={editionTypes}
            title="Edition Types"
            selectedItems={selectedEditionTypes}
            setSelectedItems={setSelectedEditionTypes}
            dropdownToggleWidth={220}
            height={35}
          />
        </Box>
        <TextField
          size="small"
          type="number"
          label="Page"
          placeholder="Page"
          value={formFields.page || ""}
          onChange={(e) =>
            setFormFields((prev) => ({ ...prev, page: e.target.value }))
          }
          sx={{ width: 80 }}
          inputProps={{ min: 1 }}
        />

        <Button
          size="small"
          type="submit"
          variant="outlined"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} /> : <SearchIcon />}
        >
          {loading ? "Searching..." : "Search"}
        </Button>
      </Box>
    </Paper>
  );
};

PublicationSearchFilters.propTypes = {
  formFields: PropTypes.shape({
    startDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
    endDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
    page: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  setFormFields: PropTypes.func.isRequired,
  selectedPublications: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedPublications: PropTypes.func.isRequired,
  selectedPubGroups: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedPubGroups: PropTypes.func.isRequired,
  selectedPubTypes: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedPubTypes: PropTypes.func.isRequired,
  selectedEditionTypes: PropTypes.arrayOf(PropTypes.string).isRequired,
  setSelectedEditionTypes: PropTypes.func.isRequired,
  refetch: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
};

export default PublicationSearchFilters;
