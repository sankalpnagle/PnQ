import PropTypes from "prop-types";
import {
  Box,
  Button,
  TextField,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import { useState, useEffect } from "react";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { useApiQuery } from "../../../hooks/useApiQuery";
import { createCity, updateCity } from "../../../api/masters/cityMaster";
import {
  fetchAllStates,
  fetchAllCountries,
} from "../../../api/masters/stateCountry";
import { snack } from "../../../@core/providers/SnackProvider";

const AddEditModal = ({ open, handleClose, selectedCity, refetch }) => {
  const [formData, setFormData] = useState({
    cityName: "",
    stateId: "",
    countryId: "",
    isActive: "Y",
  });

  const isEditMode = !!selectedCity;

  // Fetch states
  const { data: statesData = [] } = useApiQuery({
    key: "allStates",
    apiFn: fetchAllStates,
    params: {},
  });

  // Fetch countries
  const { data: countriesData = [] } = useApiQuery({
    key: "allCountries",
    apiFn: fetchAllCountries,
    params: {},
  });

  useEffect(() => {
    if (selectedCity) {
      setFormData({
        cityName: selectedCity.cityName || "",
        stateId: selectedCity.stateId || "",
        countryId: selectedCity.countryId || "",
        isActive: selectedCity.active ? "Y" : "N",
      });
    } else {
      setFormData({
        cityName: "",
        stateId: "",
        countryId: "",
        isActive: "Y",
      });
    }
  }, [selectedCity, open]);

  const { mutate: saveMutate, isLoading } = useApiMutation({
    apiFn: isEditMode ? updateCity : createCity,
    onSuccess: () => {
      snack.success(`City ${isEditMode ? "updated" : "created"} successfully`);
      refetch();
      handleClose();
    },
    onError: () => {
      snack.error(`Failed to ${isEditMode ? "update" : "create"} city`);
    },
  });

  const handleSave = () => {
    if (!formData.cityName.trim()) {
      snack.error("Please enter city name");
      return;
    }
    if (!formData.stateId) {
      snack.error("Please select state");
      return;
    }
    if (!formData.countryId) {
      snack.error("Please select country");
      return;
    }

    const payload = {
      cityName: formData.cityName.trim(),
      stateId: formData.stateId,
      countryId: formData.countryId,
    };

    if (isEditMode) {
      payload.cityId = selectedCity.cityId;
      payload.isActive = formData.isActive;
    }

    saveMutate(payload);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const states = Array.isArray(statesData)
    ? statesData
    : statesData?.result || [];
  const countries = Array.isArray(countriesData)
    ? countriesData
    : countriesData?.result || [];

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title={isEditMode ? "Edit City" : "Add City"}
      showCloseIcon
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, py: 2 }}>
        <TextField
          fullWidth
          label="City Name"
          placeholder="Enter city name"
          value={formData.cityName}
          onChange={(e) => handleChange("cityName", e.target.value)}
          size="small"
          autoFocus
          required
        />

        <FormControl fullWidth size="small" required>
          <InputLabel>State</InputLabel>
          <Select
            value={formData.stateId}
            label="State"
            onChange={(e) => handleChange("stateId", e.target.value)}
          >
            {states.map((state) => (
              <MenuItem
                key={state.stateInfo?.stateId || state.stateId}
                value={state.stateInfo?.stateId || state.stateId}
              >
                {state.stateInfo?.stateName || state.stateName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small" required>
          <InputLabel>Country</InputLabel>
          <Select
            value={formData.countryId}
            label="Country"
            onChange={(e) => handleChange("countryId", e.target.value)}
          >
            {countries.map((country) => (
              <MenuItem
                key={country.countryInfo?.countryId || country.countryId}
                value={country.countryInfo?.countryId || country.countryId}
              >
                {country.countryInfo?.countryName || country.countryName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {isEditMode && (
          <FormControl fullWidth size="small">
            <InputLabel>Active</InputLabel>
            <Select
              value={formData.isActive}
              label="Active"
              onChange={(e) => handleChange("isActive", e.target.value)}
            >
              <MenuItem value="Y">Yes</MenuItem>
              <MenuItem value="N">No</MenuItem>
            </Select>
          </FormControl>
        )}

        <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
          <Button
            onClick={handleClose}
            variant="outlined"
            size="small"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            size="small"
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

AddEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  selectedCity: PropTypes.object,
  refetch: PropTypes.func.isRequired,
};

export default AddEditModal;
