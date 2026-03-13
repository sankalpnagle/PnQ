import { Modal, Box, TextField, Autocomplete, MenuItem } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import useStore from "../../store/store";

const CellModal = ({
  open,
  setOpen,
  fields,
  setUpdatedRows,
  setTableData,
  setHighlightedUpdatedRows,
  articleType,
  setDifferData,
  testKey,
}) => {
  const [value, setValue] = useState("");
  const handleClose = () => {
    setOpen(false);
    setValue("");
  };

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
    fetchCategoryData,
    categoriesArray,
    fetchProminenceData,
    prominenceArray,
    fetchTonesData,
    tonesArray,
    fetchSubjectData,
    subjectArray,
  ]);

  //   * setting up initial value
  useEffect(() => {
    const field = fields ? fields[testKey] : "";
    setValue(field);
  }, [fields]);

  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      const updatedData = (prev, fields, value) => {
        const fieldIndex = prev.findIndex(
          (i) =>
            i[articleType] === fields[articleType] &&
            i.companyId === fields.companyId
        );

        if (fieldIndex !== -1) {
          return prev.map((row, index) =>
            (testKey === "manualProminence" || testKey === "headerSpace") &&
            index === fieldIndex
              ? {
                  ...row,
                  [testKey]: value,
                  space:
                    testKey === "headerSpace"
                      ? Number(fields.manualProminence * value).toFixed(2)
                      : Number(fields.headerSpace * value).toFixed(2),
                }
              : index === fieldIndex
              ? { ...row, [testKey]: value }
              : row
          );
        } else {
          return [...prev, { ...fields, [testKey]: value }];
        }
      };

      const updatedRows = (prev) => updatedData(prev, fields, value);

      setDifferData((prev) => {
        const differIndex = prev.findIndex(
          (i) =>
            i[articleType] === fields[articleType] &&
            i.companyId === fields.companyId
        );
        if (differIndex === -1) {
          return [...prev, { ...fields }];
        }
        return prev;
      });

      setUpdatedRows(updatedRows);
      setTableData(updatedRows);
      setHighlightedUpdatedRows(updatedRows);

      setValue("");
      handleClose();
    }
  };

  // * get options
  function getValueOptions(key) {
    const subjectKey =
      articleType === "socialFeedId" ? "subject" : "reportingSubject";
    const toneKey = articleType === "socialFeedId" ? "tone" : "reportingTone";
    const prominenceKey =
      articleType === "socialFeedId" ? "prominence" : "manualProminence";
    switch (key) {
      case subjectKey:
        return subjectArray.map((i) => ({ value: i.id, label: i.name })) || [];
      case toneKey:
        return (
          tonesArray.map((i) => ({ value: i.value, label: i.tonality })) || []
        );
      case prominenceKey:
        return (
          prominenceArray.map((i) => ({
            value: i.value,
            label: i.prominence,
          })) || []
        );
      case "subcategory":
        return (
          categoriesArray.map((i) => ({ value: i.id, label: i.name })) || []
        );
      default:
        return [];
    }
  }

  function renderAutoComplete(key) {
    const ddValues = new Set([
      "subject",
      "tone",
      "prominence",
      "subcategory",
      "reportingTone",
      "reportingSubject",
      "manualProminence",
    ]);
    return ddValues.has(key);
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-textfield"
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Box
        sx={{
          bgcolor: "transparent",
          borderRadius: 2,
          p: 1,
          width: "400px",
          backdropFilter: "blur(10px)",
        }}
      >
        {renderAutoComplete(testKey) ? (
          <Autocomplete
            disablePortal
            options={getValueOptions(testKey)}
            fullWidth
            size="small"
            value={value}
            onChange={(e, newValue) =>
              setValue(
                testKey === "subject" ||
                  testKey === "reportingSubject" ||
                  testKey === "reportingTone"
                  ? newValue.label
                  : newValue.value
              )
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label={""}
                InputLabelProps={{ style: { fontSize: "0.8em" } }}
                onKeyDown={handleKeyPress}
              />
            )}
            renderOption={(props, option) => (
              <MenuItem {...props} style={{ fontSize: "0.8em" }}>
                {option.label}
              </MenuItem>
            )}
          />
        ) : (
          <TextField
            label={`Enter a text to change your'e ${testKey}`}
            placeholder={`Enter new value for ${testKey}`}
            multiline
            fullWidth
            rows={4}
            variant="outlined"
            autoFocus
            InputProps={{ style: { fontSize: "0.9em" } }}
            sx={{
              borderRadius: 1,
            }}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyPress}
          />
        )}
      </Box>
    </Modal>
  );
};

CellModal.propTypes = {
  open: PropTypes.bool.isRequired, // Boolean, required
  setOpen: PropTypes.func.isRequired, // Function, required
  fields: PropTypes.object, // Object, optional
  setUpdatedRows: PropTypes.func.isRequired, // Function, required
  setTableData: PropTypes.func.isRequired, // Function, required
  setHighlightedUpdatedRows: PropTypes.func.isRequired, // Function, required
  articleType: PropTypes.string, // String, optional (default provided)
  setDifferData: PropTypes.func.isRequired, // Function, required
  testKey: PropTypes.string.isRequired, // String, required
};
export default CellModal;
