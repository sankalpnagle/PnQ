import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

export const handlePostData = async (
  updatedRows,
  currentDateWithTime,
  setSavedSuccess,
  setPostingLoading,
  setUpdatedRows,
  setSelectedRowData,
  setSearchedData,
  setUnsavedChanges,
  setEditValue,
  setEditRow,
  setHighlightUpdatedRows,
  tableData,
  setTableData,
  differData,
  setDifferData
) => {
  setSavedSuccess(true);
  setPostingLoading(true);

  // Separate valid and invalid rows
  const invalidRows = updatedRows.filter((row) =>
    ["tone", "prominence", "subject"].some((field) => row[field] === "Unknown")
  );

  const validRows = updatedRows.filter((row) =>
    ["tone", "prominence", "subject"].every((field) => row[field] !== "Unknown")
  );

  const hasValidRows = validRows.length > 0;
  const hasOneInvalidRowWithNoValid =
    !validRows.length && invalidRows.length === 1;
  const hasInvalidRows = invalidRows.length > 0;

  if (hasOneInvalidRowWithNoValid) {
    toast.error("Some Mandatory Fields are Empty");
    return;
  }
  if (hasInvalidRows) {
    toast.error(
      "Some Mandatory Fields are Empty. Only valid rows will be updated."
    );
  }

  if (!hasValidRows) {
    toast.error("No data to save.");
    setPostingLoading(false);
    return;
  }

  const dataToSending = differData
    .map((selectedItem) => {
      const updatedData = validRows.filter(
        (row) =>
          row.socialFeedId === selectedItem.socialFeedId &&
          row.companyId === selectedItem.companyId
      );

      let modifiedFields = {};

      updatedData.forEach((updatedRow) => {
        const modifiedFieldsForRow = {};

        // Compare each field with the selected row
        if (updatedRow.prominence !== selectedItem.prominence) {
          modifiedFieldsForRow.prominence = updatedRow.prominence;
        }
        if (updatedRow.subject !== selectedItem.subject) {
          modifiedFieldsForRow.reportingSubject = updatedRow.subject;
        }
        if (updatedRow.tone !== selectedItem.tone) {
          modifiedFieldsForRow.reportingTone = updatedRow.tone;
        }
        if (updatedRow.subcategory !== selectedItem.subcategory) {
          modifiedFieldsForRow.subcategory = updatedRow.subcategory;
        }
        if (updatedRow.headline !== selectedItem.headline) {
          modifiedFieldsForRow.headline = updatedRow.headline;
        }
        if (updatedRow.remarks !== selectedItem.remarks) {
          modifiedFieldsForRow.remarks = updatedRow.remarks;
        }
        if (updatedRow.keyword !== selectedItem.keyword) {
          modifiedFieldsForRow.keyword = updatedRow.keyword;
        }
        if (updatedRow.headSummary !== selectedItem.headSummary) {
          modifiedFieldsForRow.summary = updatedRow.headSummary;
        }
        if (updatedRow.detailSummary !== selectedItem.detailSummary) {
          modifiedFieldsForRow.detailSummary = updatedRow.detailSummary;
        }
        if (updatedRow.authorName !== selectedItem.authorName) {
          modifiedFieldsForRow.author = updatedRow.authorName;
        }

        // Merge modified fields for this row with overall modified fields
        modifiedFields = { ...modifiedFields, ...modifiedFieldsForRow };
      });

      if (Object.keys(modifiedFields).length > 0) {
        return {
          socialFeedId: selectedItem.socialFeedId,
          companyId: selectedItem.companyId,
          ...modifiedFields,
        };
      }
      return null;
    })
    .filter((entry) => entry !== null);

  try {
    if (dataToSending.length > 0) {
      await axiosInstance.post("/updateQc2Online", dataToSending);

      // Remove updated rows from table data
      const updatedSocialFeedIds = validRows.map((row) => row.socialFeedId);
      const updatedCompanyIds = validRows.map((row) => row.companyId);
      const newTableData = tableData.filter(
        (row) =>
          !updatedSocialFeedIds.includes(row.socialFeedId) ||
          !updatedCompanyIds.includes(row.companyId)
      );

      setUpdatedRows(invalidRows);
      setPostingLoading(false);
      setSelectedRowData([]);
      setHighlightUpdatedRows(invalidRows);
      setSearchedData([]);
      setDifferData([]);

      setUnsavedChanges(false);
      // setEditValue("");
      // setEditRow("");
      setTableData(newTableData);

      toast.success(`${dataToSending.length} rows updated successfully!`);
    } else {
      setPostingLoading(false);
    }
  } catch (error) {
    console.log(error.message);
  } finally {
    setPostingLoading(false);
  }
};
