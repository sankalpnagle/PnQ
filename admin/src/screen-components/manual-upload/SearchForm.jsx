import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import CustomTextField from "../../@core/CutsomTextField";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import MuiSelectRichOptions from "../basketCityPub-components/CountrySelector";
import { useState } from "react";

const SearchForm = ({
  searchDates,
  handleDateChange,
  publicationValue,
  setPublicationValue,
  topPublication,
  setTopPublication,
  errorListLoading,
  fetchErrorList,
}) => {
  const [selectedCountry, setSelectedCountry] = useState("IN");

  return (
    <Box
      component={"form"}
      onSubmit={fetchErrorList}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        py: 1,
        flexWrap: "wrap",
      }}
    >
      {searchDates.map((field) => (
        <BaseDatePicker
          label={field.label}
          key={field.name}
          showTime
          size="small"
          value={field.initialValue}
          onChange={(value) => handleDateChange(value, field.name)}
        />
      ))}

      <MuiSelectRichOptions
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
      />

      <CustomTextField
        type="text"
        width={200}
        placeholder={"Publication"}
        isMediumSize
        value={publicationValue}
        setValue={setPublicationValue}
      />
      <FormGroup>
        <FormControlLabel
          label={
            <Typography variant="h6" fontSize={"0.9em"}>
              Top Publication
            </Typography>
          }
          control={
            <Checkbox
              checked={topPublication}
              onChange={() => setTopPublication(!topPublication)}
            />
          }
        />
      </FormGroup>
      <Button
        size="small"
        variant={errorListLoading ? "outlined" : "contained"}
        type="submit"
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
        disabled={errorListLoading}
        startIcon={errorListLoading && <CircularProgress size={"1em"} />}
      >
        {" "}
        Search | Refresh
      </Button>
    </Box>
  );
};

SearchForm.propTypes = {
  searchDates: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      initialValue: PropTypes.string.isRequired,
    })
  ).isRequired,
  handleDateChange: PropTypes.func.isRequired,
  publicationValue: PropTypes.string.isRequired,
  setPublicationValue: PropTypes.func.isRequired,
  topPublication: PropTypes.bool.isRequired,
  setTopPublication: PropTypes.func.isRequired,
  errorListLoading: PropTypes.bool.isRequired,
  fetchErrorList: PropTypes.func.isRequired,
};
export default SearchForm;
