/* eslint-disable react-hooks/exhaustive-deps */
import { Grid, Autocomplete, TextField, MenuItem } from "@mui/material";
import PropTypes from "prop-types";
import useStore from "../../store/store";
import { useMemo, useRef, useEffect } from "react";

const FormGrid = ({
  reportingTone,
  setReportingTone,
  prominence,
  setProminence,
  subject,
  setSubject,
  category,
  setCategory,
  customSubjects,
  setCustomSubjects,
}) => {
  const {
    subjectData: subjectArray,
    tonesData: tonesArray,
    prominenceData: prominenceArray,
    categoryData: categoriesArray,
    fetchSubjectData,
    fetchTonesData,
    fetchProminenceData,
    fetchCategoryData,
  } = useStore();

  const hasFetched = useRef({
    subjectData: false,
    tonesData: false,
    prominenceData: false,
    categoryData: false,
  });

  // Fetch data in useEffect - never during render (fixes "Cannot update component while rendering" infinite loop)
  useEffect(() => {
    if (!hasFetched.current.subjectData && !subjectArray?.length) {
      fetchSubjectData();
      hasFetched.current.subjectData = true;
    }
    if (!hasFetched.current.tonesData && !tonesArray?.length) {
      fetchTonesData();
      hasFetched.current.tonesData = true;
    }
    if (!hasFetched.current.prominenceData && !prominenceArray?.length) {
      fetchProminenceData();
      hasFetched.current.prominenceData = true;
    }
    if (!hasFetched.current.categoryData && !categoriesArray?.length) {
      fetchCategoryData();
      hasFetched.current.categoryData = true;
    }
  }, [
    subjectArray?.length,
    tonesArray?.length,
    prominenceArray?.length,
    categoriesArray?.length,
    fetchSubjectData,
    fetchTonesData,
    fetchProminenceData,
    fetchCategoryData,
  ]);

  // Memoize fields - no side effects, pure computation only
  const fields = useMemo(() => [
      {
        label: "Tone",
        value: reportingTone,
        setValue: setReportingTone,
        options:
          tonesArray.map((i) => ({ value: i.value, label: i.tonality })) || [],
        isMultiple: false,
      },
      {
        label: "Prominence",
        value: prominence,
        setValue: setProminence,
        options:
          prominenceArray.map((i) => ({
            value: i.value,
            label: i.prominence,
          })) || [],
        isMultiple: false,
      },
      {
        label: "Subject",
        value: subject,
        setValue: setSubject,
        options:
          subjectArray.map((i) => ({ value: i.id, label: i.name })) || [],
        isMultiple: false,
      },
      {
        label: "Custom Subject",
        value: customSubjects,
        setValue: setCustomSubjects,
        options: [],
        isMultiple: true,
      },
      {
        label: "Category",
        value: category,
        setValue: setCategory,
        options:
          categoriesArray.map((i) => ({ value: i.id, label: i.name })) || [],
        isMultiple: false,
      },
    ], [
    subjectArray,
    tonesArray,
    prominenceArray,
    categoriesArray,
    reportingTone,
    prominence,
    subject,
    category,
    setReportingTone,
    setProminence,
    setSubject,
    setCategory,
  ]);

  return (
    <Grid container spacing={1}>
      {fields.map((field, index) => (
        <Grid item xs={12} key={index}>
          <Autocomplete
            disablePortal
            options={field.options || []}
            fullWidth
            multiple={field.isMultiple}
            size="small"
            value={field.isMultiple ? field.value || [] : field.value || null}
            onChange={(e, newValue) => {
              field.setValue(field.isMultiple ? newValue || [] : newValue);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={field.label}
                InputLabelProps={{ style: { fontSize: "0.8em" } }}
              />
            )}
            renderOption={(props, option) => (
              <MenuItem {...props} style={{ fontSize: "0.8em" }}>
                {option.label}
              </MenuItem>
            )}
          />
        </Grid>
      ))}
    </Grid>
  );
};

// Defining PropTypes
FormGrid.propTypes = {
  reportingTone: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  setReportingTone: PropTypes.func.isRequired,
  prominence: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  setProminence: PropTypes.func.isRequired,
  subject: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  setSubject: PropTypes.func.isRequired,
  customSubjects: PropTypes.array,
  setCustomSubjects: PropTypes.func.isRequired,
  category: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  setCategory: PropTypes.func.isRequired,
};

export default FormGrid;
