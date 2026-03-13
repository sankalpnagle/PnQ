import PropTypes from "prop-types";
import { useContext, useState } from "react";
import { makeStyles } from "@mui/styles";
import toast from "react-hot-toast";

// * component imports
import Delete from "./Delete";
import { calculateSpace } from "./helpers/calculateSpace";
import { ResearchContext } from "../../../../context/ContextProvider";
import { getRowClass } from "../../../../utils/getRowClass";
import ApplyFilter from "../../../../@core/global-filter/ApplyFilter";
import ApplyFilterComp from "../../../../components/ApplyFilters/ApplyFilterComp";
import axiosInstance from "../../../../../axiosConfig";
import { getTonality } from "../../../../utils/getTonality";
import { getProminence } from "../../../../utils/getProminence";
import { Box } from "@mui/material";
import { addSuggestion } from "../../../../utils/getSuggestions";

const useStyles = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
    marginTop: "1em",
  },
  textField: {
    "& .MuiInputBase-input": {
      fontSize: "0.8em",
    },
  },
  resize: {
    fontSize: "0.8em",
    height: 25,
  },
  headerCheckBox: {
    color: "var(--primary-foreground)",
  },
}));
const EditSection = ({
  selectedItems,
  setSelectedItems,
  qc2PrintTableData,
  setQc2PrintTableData,
  searchedData,
  setSearchedData,
  setHighlightRows,
  updatedData,
  setUpdatedData,
  differData,
  setDifferData,
}) => {
  const { setUnsavedChanges } = useContext(ResearchContext);
  const classes = useStyles();
  const [editRow, setEditRow] = useState("");
  const [editValue, setEditValue] = useState("");
  const [applyLoading, setApplyLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  // * filter Box States
  const [filterBoxState, setFilterBoxState] = useState({
    collapsed: false,
    landscape: false,
  });

  // updated data to snd database
  const [reportingTone, setReportingTone] = useState("");
  const [subject, setSubject] = useState("");
  const [customSubjects, setCustomSubjects] = useState([]);
  const [category, setCategory] = useState("");
  const [prominence, setProminence] = useState("");
  const handleEditRowChange = (e) => {
    setEditRow(e.target.value);
  };

  //updating table data
  const handleApplyChanges = () => {
    if (selectedItems.length <= 0)
      return toast.error("Please select at least one item to update", {
        autoClose: 3000,
      });

    setApplyLoading(true);

    const isHeaderSpace = Boolean(editRow === "header_space");

    // Prevent duplicates in differData
    const newDifferData = [...differData];
    selectedItems.forEach((item) => {
      const index = newDifferData.findIndex(
        (row) =>
          row.articleId === item.articleId && row.companyId === item.companyId
      );
      if (index === -1) {
        newDifferData.push(item);
      }
    });
    setDifferData(newDifferData);

    if (selectedItems.length > 0) {
      // setting up suggestions
      if (editRow === "remarks" && editValue) {
        addSuggestion("remarks", editValue);
      }
      const updatedSelectedRows = selectedItems.map((row) => ({
        ...row,
        reportingTone:
          reportingTone?.label ||
          getTonality(row.reportingTone, true) ||
          row.reportingTone,
        reportingSubject: subject.label || row.reportingSubject,
        subcategory: category?.label || row.subcategory,
        manualProminence:
          prominence?.value ||
          getProminence(row.manualProminence, true) ||
          row.manualProminence,
        space: calculateSpace(row, isHeaderSpace, prominence?.label, editValue),

        detailSummary:
          (editRow === "detailSummary" && editValue) || row.detailSummary,
        headline: (editRow === "headline" && editValue) || row.headline,
        headSummary:
          (editRow === "headSummary" && editValue) || row.headSummary,
        author: (editRow === "authorName" && editValue) || row.author,
        keyword: (editRow === "keyword" && editValue) || row.keyword,
        remarks: (editRow === "remarks" && editValue) || row.remarks,
        headerSpace:
          (editRow === "headerSpace" && Number(editValue).toFixed(2)) ||
          row.headerSpace,
      }));

      // Prevent duplicates in updatedData
      const newUpdatedData = [...updatedData];
      updatedSelectedRows.forEach((updatedRow) => {
        const index = newUpdatedData.findIndex(
          (row) =>
            row.articleId === updatedRow.articleId &&
            row.companyId === updatedRow.companyId
        );
        if (index > -1) {
          newUpdatedData[index] = updatedRow;
        } else {
          newUpdatedData.push(updatedRow);
        }
      });

      const updatedTableData = qc2PrintTableData.map((row) => {
        const updatedRow = updatedSelectedRows.find(
          (selectedRow) =>
            selectedRow.articleId === row.articleId &&
            selectedRow.companyId === row.companyId
        );
        return updatedRow || row;
      });

      const updatedSearchedData = searchedData.map((row) => {
        const updatedRow = updatedSelectedRows.find(
          (selectedRow) =>
            selectedRow.articleId === row.articleId &&
            selectedRow.companyId === row.companyId
        );
        return updatedRow || row;
      });

      setUpdatedData(newUpdatedData);
      setHighlightRows(newUpdatedData);
      setQc2PrintTableData(updatedTableData);
      setSearchedData(updatedSearchedData);
      setSelectedItems([]);
      setUnsavedChanges(true);
    }
    setApplyLoading(false);
    // setEditRow("");
  };

  const handleSave = async () => {
    // Separate valid and invalid rows
    const invalidRows = updatedData.filter((row) =>
      ["reportingTone", "manualProminence", "reportingSubject"].some(
        (field) => row[field] === "Unknown" || !row[field]
      )
    );

    const validRows = updatedData.filter((row) =>
      ["reportingTone", "manualProminence", "reportingSubject"].every(
        (field) =>
          row.hasOwnProperty(field) && row[field] && row[field] !== "Unknown"
      )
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
      return;
    }

    let dataToSending = differData
      .map((selectedItem) => {
        const updatedRows = validRows.filter(
          (row) =>
            row.articleId === selectedItem.articleId &&
            row.companyId === selectedItem.companyId
        );

        let modifiedFields = {};

        updatedRows.forEach((updatedRow) => {
          const modifiedFieldsForRow = {};

          if (updatedRow.headline !== selectedItem.headline) {
            modifiedFieldsForRow.headlines = updatedRow.headline;
          }
          if (updatedRow.headSummary !== selectedItem.headSummary) {
            modifiedFieldsForRow.headSummary = updatedRow.headSummary;
          }
          if (updatedRow.author !== selectedItem.author) {
            modifiedFieldsForRow.author = updatedRow.author;
          }
          if (updatedRow.detailSummary !== selectedItem.detailSummary) {
            modifiedFieldsForRow.detailsSummary = updatedRow.detailSummary;
          }
          if (updatedRow.keyword !== selectedItem.keyword) {
            modifiedFieldsForRow.keyword = updatedRow.keyword;
          }
          if (updatedRow.manualProminence !== selectedItem.manualProminence) {
            modifiedFieldsForRow.prominence = updatedRow.manualProminence;
          }
          if (updatedRow.reportingSubject !== selectedItem.reportingSubject) {
            modifiedFieldsForRow.reportingSubject = updatedRow.reportingSubject;
          }
          if (updatedRow.reportingTone !== selectedItem.reportingTone) {
            modifiedFieldsForRow.reportingTone = getTonality(
              updatedRow.reportingTone,
              true
            );
          }
          if (updatedRow.socialFeedId !== selectedItem.socialFeedId) {
            modifiedFieldsForRow.socialFeedId = updatedRow.socialFeedId;
          }
          if (updatedRow.subcategory !== selectedItem.subcategory) {
            modifiedFieldsForRow.subcategory = updatedRow.subcategory;
          }
          if (updatedRow.remarks !== selectedItem.remarks) {
            modifiedFieldsForRow.remarks = updatedRow.remarks;
          }
          if (updatedRow.space !== selectedItem.space) {
            modifiedFieldsForRow.space = updatedRow.space;
          }

          modifiedFields = { ...modifiedFields, ...modifiedFieldsForRow };
        });

        if (Object.keys(modifiedFields).length > 0) {
          return {
            articleId: selectedItem.articleId,
            companyId: selectedItem.companyId,
            ...modifiedFields,
          };
        }

        return null;
      })
      .filter((entry) => entry !== null);

    try {
      if (dataToSending.length > 0) {
        setSaveLoading(true);
        const res = await axiosInstance.post("/updateQc2Print", dataToSending);

        const statusCode = res.data?.apiStatus?.statusCode;
        
        // Check if API call was successful (statusCode can be number 1 or string "1")
        if (statusCode === 1 || statusCode === "1") {
          const successCount = res.data?.processStatus?.logData?.success?.length || dataToSending.length;
          toast.success(`${successCount} rows updated successfully.`);
          
          const updatedTableData = qc2PrintTableData.filter(
            (row) =>
              !validRows.some(
                (updatedRow) =>
                  updatedRow.articleId === row.articleId &&
                  updatedRow.companyId === row.companyId
              )
          );

          setQc2PrintTableData(updatedTableData);
          setSelectedItems(invalidRows);
          setHighlightRows(invalidRows);
          setSearchedData([]);
          setUnsavedChanges(false);
          setUpdatedData(invalidRows);
          setDifferData(invalidRows);
        } else {
          const errorMessage = res.data?.apiStatus?.message || res.data?.processStatus?.message || "No Data to Save.";
          toast.error(errorMessage);
        }
      } else {
        toast.error("No data to save");
      }
      setSaveLoading(false);
    } catch (error) {
      toast.error(error.message);
      setSaveLoading(false);
    }
  };

  const handleDialogOpen = () => {
    setOpenDeleteDialog((prev) => !prev);
  };

  const handleSaveQc3 = async () => {
    try {
      const filteredRows = selectedItems.filter(
        (row) =>
          getRowClass(
            row,
            "manualProminence",
            "reportingTone",
            "reportingSubject"
          ) === "accept"
      );
      const data = filteredRows.map((item) => ({
        articleId: item.articleId,
        companyId: item.companyId,
        ...item,
      }));

      if (!filteredRows.length) {
        toast(
          "To save, ensure that QC2 is not done and QC3 is done, or check tone, subject, and prominence."
        );
        return;
      }

      const response = await axiosInstance.post("/updateQc2Print/", data);
      if (response.data.result.success.length) {
        toast.success(
          `${response.data.result.success.length} Records updated.`
        );
        setSelectedItems([]);
      }
      if (response.data.result.errors.length > 0) {
        toast.success(
          `${response.data.result.success.length} Records not updated.`
        );
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  // total row count
  let totalRows = searchedData.length ? searchedData : qc2PrintTableData;

  return (
    <Box position={"relative"}>
      <ApplyFilter setFilterBoxState={setFilterBoxState}>
        <ApplyFilterComp
          filterBoxState={filterBoxState}
          applyLoading={applyLoading}
          handleApplyChanges={handleApplyChanges}
          classes={classes}
          handlePostData={handleSave}
          postingLoading={saveLoading}
          selectedRowData={selectedItems}
          editRow={editRow}
          editValue={editValue}
          category={category}
          setCategory={setCategory}
          handleAcceptAuto={handleSaveQc3}
          handleDialogOpen={handleDialogOpen}
          handleEditRowChange={handleEditRowChange}
          prominence={prominence}
          setProminence={setProminence}
          reportingTone={reportingTone}
          setReportingTone={setReportingTone}
          subject={subject}
          setSubject={setSubject}
          customSubjects={customSubjects}
          setCustomSubjects={setCustomSubjects}
          setEditValue={setEditValue}
          totalRecords={totalRows}
        />
      </ApplyFilter>
      <Delete
        open={openDeleteDialog}
        setOpen={setOpenDeleteDialog}
        selectedArticles={selectedItems}
        setSelectedArticles={setSelectedItems}
        qc2PrintTableData={qc2PrintTableData}
        setQc2PrintTableData={setQc2PrintTableData}
      />
    </Box>
  );
};
EditSection.propTypes = {
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  qc2PrintTableData: PropTypes.array.isRequired,
  setQc2PrintTableData: PropTypes.func.isRequired,
  searchedData: PropTypes.array.isRequired,
  setSearchedData: PropTypes.func.isRequired,
  setHighlightRows: PropTypes.func.isRequired,
  differData: PropTypes.array.isRequired,
  setDifferData: PropTypes.func.isRequired,
  updatedData: PropTypes.array.isRequired,
  setUpdatedData: PropTypes.func.isRequired,
};

export default EditSection;
