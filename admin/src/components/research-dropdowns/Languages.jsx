/* eslint-disable react-hooks/exhaustive-deps */
import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";
// import useFetchMongoData from "../../hooks/useFetchMongoData";
import useStore from "../../store/store";
import { useEffect } from "react";

const Languages = ({ language, setLanguage, classes, isDisabled }) => {
  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
  };
  const { languageData, fetchLanguageData } = useStore();
  useEffect(() => {
    if (!languageData.length) {
      fetchLanguageData();
    }
  }, [languageData.length]);

  const getSelectedLanguageNames = (selectedLanguageIds) => {
    return selectedLanguageIds
      .map((id) => languageData.find((lang) => lang.id === id)?.name || "")
      .filter((name) => name !== "")
      .join(", ");
  };

  return (
    <FormControl size="small" fullWidth sx={{ width: "100%" }}>
      <InputLabel id="language-select" sx={{ fontSize: "0.9em" }}>
        Language
      </InputLabel>
      <Select
        labelId="language-select"
        label="Language"
        multiple
        fullWidth
        value={language} // Selected language IDs
        onChange={handleLanguageChange}
        className={classes.dropDowns}
        disabled={isDisabled}
        MenuProps={{ PaperProps: { style: { height: 200 } } }}
        sx={{ fontSize: "0.8em" }}
        size="small"
        renderValue={(selected) => {
          if (selected.length === 0) {
            return <em>Languages</em>;
          }
          return getSelectedLanguageNames(selected); // Render selected language names
        }}
      >
        {languageData.map((language) => (
          <MenuItem
            key={language.id}
            value={language.id} // Store language ID as value
            sx={{ fontSize: "0.8em" }}
          >
            {language.name} {/* Display language name */}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

Languages.propTypes = {
  language: PropTypes.arrayOf(PropTypes.string).isRequired, // Array of selected language codes (IDs)
  setLanguage: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  isDisabled: PropTypes.bool,
};

export default Languages;
