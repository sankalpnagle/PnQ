import { useCallback, useContext, useEffect, useState } from "react";
import { Box, Button, Divider, IconButton } from "@mui/material";
import { makeStyles } from "@mui/styles";
import toast from "react-hot-toast";
import AutorenewIcon from "@mui/icons-material/Autorenew";

// * constants
import { ResearchContext } from "../../context/ContextProvider";
import { getRowClass } from "../../utils/getRowClass";

// * components
import TextFields from "../TextFields/TextField";
import MainTable from "../table/MainTable";
import PropTypes from "prop-types";
import FirstFind from "../research-dropdowns/table-dropdowns/FirstFind";
import TableRadio from "../table-radio/TableRadio";
import SecondFind from "../research-dropdowns/table-dropdowns/SecondFind";
import Delete from "../deleteData/popupModal/Delete";
import ApplyFilter from "../../@core/global-filter/ApplyFilter";
import ApplyFilterComp from "../ApplyFilters/ApplyFilterComp";
import axiosInstance from "../../../axiosConfig";
import CellSettings from "./CellSettings";
import { Search } from "@mui/icons-material";
import { handlePostData } from "./actions/handlePost";
import ExportButton from "../../@core/ExportButton";
import { getSafeFilename } from "../../utils/getSafeFileName";
import { addSuggestion } from "../../utils/getSuggestions";
import { snack } from "../../@core/providers/SnackProvider";

const useStyles = makeStyles(() => ({
  dropDowns: {
    fontSize: "0.8em",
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
const ResearchTable = ({
  tableDataLoading,
  tableData,
  // tableHeaders,
  setTableData,
  selectedClient,
  handleSearch: fetchMainTableData,
}) => {
  const classes = useStyles();
  // context values
  const { setUnsavedChanges } = useContext(ResearchContext);

  // state variables for posting data to database
  const [currentDateWithTime, setCurrentDateWithTime] = useState("");
  const [postingLoading, setPostingLoading] = useState(false);

  // dropdown items (for editing/updating row values)
  const [editRow, setEditRow] = useState("");
  // selectedRowData
  const [selectedRowData, setSelectedRowData] = useState([]);
  // search values from the table
  const [selectedRadioValue, setSelectedRadioValue] = useState(null);
  const [headerForSearch, setHeaderForSearch] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [secondHeaderForSearch, setSecondHeaderForSearch] = useState("");
  const [secondSearchValue, setSecondSearchValue] = useState("");
  const [searchedData, setSearchedData] = useState([]);
  const [applyLoading, setApplyLoading] = useState(false);
  // data for the edit
  const [editValue, setEditValue] = useState("");
  const [updatedRows, setUpdatedRows] = useState([]);

  // for highlight purpose
  const [highlightUpdatedRows, setHighlightUpdatedRows] = useState([]);
  // saved success
  const [savedSuccess, setSavedSuccess] = useState(false);
  // sorting
  const [sortLoading, setSortLoading] = useState(false);
  const [sortDirection, setSortDirection] = useState("asc");
  const [sortColumn, setSortColumn] = useState("");

  // * apply states
  const [reportingTone, setReportingTone] = useState("");
  const [prominence, setProminence] = useState("");
  const [subject, setSubject] = useState("");
  const [customSubjects, setCustomSubjects] = useState([]);
  const [category, setCategory] = useState("");

  // * filter Box States
  const [filterBoxState, setFilterBoxState] = useState({
    collapsed: false,
    landscape: false,
  });

  const applySort = useCallback(async () => {
    setSortLoading(true);
    let sortedData = [];

    if (searchedData.length > 0) {
      sortedData = [...searchedData];
    } else {
      sortedData = [...tableData];
    }

    await new Promise((resolve) => {
      setTimeout(() => {
        sortedData.sort((a, b) => {
          const valueA = (a[sortColumn.toLocaleLowerCase()] || "")
            .toString()
            .toLowerCase();
          const valueB = (b[sortColumn.toLocaleLowerCase()] || "")
            .toString()
            .toLowerCase();

          if (!isNaN(valueA) && !isNaN(valueB)) {
            return sortDirection === "asc" ? valueA - valueB : valueB - valueA;
          } else {
            const comparison = valueA.localeCompare(valueB);
            return sortDirection === "asc" ? comparison : -comparison;
          }
        });

        if (searchedData.length > 0) {
          setSearchedData(sortedData);
        } else {
          setTableData(sortedData);
        }

        resolve();
      }, 1000);
    });

    setSortLoading(false);
  }, [
    searchedData,
    tableData,
    sortColumn,
    sortDirection,
    setSearchedData,
    setTableData,
    setSortLoading,
  ]);

  useEffect(() => {
    applySort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortColumn, sortDirection]);

  // search function using table header
  const handleTableSearchUsingHeader = (event) => {
    setHeaderForSearch(event.target.value);
    setSearchValue("");
    setSelectedRadioValue(null);
    setSecondHeaderForSearch("");
    setSecondSearchValue("");
  };

  const handleSecondSearchUsingHeader = (event) => {
    if (!selectedRadioValue) {
      toast.error("Please select AND or OR condition first!", {
        autoClose: 2000,
      });
      return;
    }
    setSecondHeaderForSearch(event.target.value);
    setSecondSearchValue("");
  };
  // radio change
  const handleChange = (event) => {
    if (!headerForSearch) {
      toast.error("Please Select a Header first", {
        autoClose: 2000,
      });
      return;
    }
    setSelectedRadioValue(event.target.value);
  };

  const handleEditRowChange = (e) => {
    const { value } = e.target;
    setEditRow(value);
    const firstValue = selectedRowData?.find(
      (item) => item[value] !== undefined && item[value] !== ""
    )?.[value];

    if (firstValue !== undefined) {
      setEditValue(String(firstValue));
    }
  };

  // * imp state for differ when saving to the db
  const [differData, setDifferData] = useState([]);

  //updating table data
  const handleApplyChanges = () => {
    if (selectedRowData.length < 0)
      return toast.error("Please select at least one item to update", {
        autoClose: 3000,
      });
    // Prevent duplicates in differData
    const newDifferData = [...differData];

    selectedRowData.forEach((item) => {
      const index = newDifferData.findIndex(
        (row) =>
          row.socialFeedId === item.socialFeedId &&
          row.companyId === item.companyId
      );
      if (index === -1) {
        newDifferData.push(item);
      }
    });
    setDifferData(newDifferData);

    setApplyLoading(true);
    if (selectedRowData.length > 0) {
      // setting up the suggestions
      if (editRow === "remarks" && editValue) {
        addSuggestion("remarks", editValue);
      }
      const updatedSelectedRows = selectedRowData.map((row) => ({
        ...row,
        tone: reportingTone?.value || row.tone,
        subject: subject?.label || row.subject,
        subcategory: category?.label || row.subcategory,
        prominence: prominence?.value || row.prominence,
        detailSummary:
          (editRow === "detailSummary" && editValue) || row.detailSummary,
        headline: (editRow === "headline" && editValue) || row.headline,
        headSummary:
          (editRow === "headSummary" && editValue) || row.headSummary,
        authorName: (editRow === "authorName" && editValue) || row.authorName,
        keyword: (editRow === "keyword" && editValue) || row.keyword,
        remarks: (editRow === "remarks" && editValue) || row.remarks,
      }));

      const updatedTableData = tableData.map((row) => {
        const updatedRow = updatedSelectedRows.find(
          (selectedRow) =>
            selectedRow.socialFeedId === row.socialFeedId &&
            selectedRow.companyId === row.companyId
        );
        return updatedRow || row;
      });

      const updatedSearchedData = searchedData.map((row) => {
        const updatedRow = updatedSelectedRows.find(
          (selectedRow) =>
            selectedRow.socialFeedId === row.socialFeedId &&
            selectedRow.companyId === row.companyId
        );
        return updatedRow || row;
      });

      setUpdatedRows((prev) => {
        const filteredPrev = prev.filter((prevRow) => {
          return !updatedSelectedRows.some((updatedRow) => {
            return (
              updatedRow.socialFeedId === prevRow.socialFeedId &&
              updatedRow.companyId === prevRow.companyId
            );
          });
        });
        return [...filteredPrev, ...updatedSelectedRows];
      });

      setHighlightUpdatedRows((prev) => [...prev, ...updatedSelectedRows]);

      setTableData(updatedTableData);
      setSearchedData(updatedSearchedData);
      setUnsavedChanges(true);
    }
    setSelectedRowData([]);
    setApplyLoading(false);
  };

  const handleSearch = useCallback(
    (e) => {
      e.preventDefault();
      if (selectedRowData.length > 0) {
        var userChoice = confirm("Do you want to uncheck previous selection?");

        if (userChoice) {
          setSelectedRowData([]);
        }
      }

      let output = [];

      if (headerForSearch === "all") {
        output = tableData.filter((rowData) => {
          const allRowValues = Object.values(rowData).join(" ").toLowerCase();
          return allRowValues.includes(searchValue.toLowerCase());
        });

        if (output.length === 0) {
          output = tableData;
          toast.error("No results found. Showing all data.", {
            autoClose: 2000,
          });
        }
      } else if (headerForSearch !== "all" && !secondHeaderForSearch) {
        output = tableData.filter((rowData) => {
          const specificRowValue = (rowData[headerForSearch] ?? "")
            .toString()
            .toLowerCase();
          return specificRowValue.includes(searchValue.toLowerCase());
        });

        if (output.length === 0) {
          toast.error("No results found. Showing all data.", {
            autoClose: 2000,
          });
          output = tableData;
        }
      } else if (headerForSearch !== "all" && secondHeaderForSearch === "all") {
        if (!selectedRadioValue) {
          toast.error("Please select AND or OR condition first!", {
            autoClose: 2000,
          });
          output = [...tableData];
        } else {
          output = tableData.filter((rowData) => {
            const firstHeaderValue = (rowData[headerForSearch] ?? "")
              .toString()
              .toLowerCase();
            const secondRowValues = Object.values(rowData)
              .join(" ")
              .toLowerCase();

            const firstCondition = firstHeaderValue.includes(
              searchValue.toLowerCase()
            );
            const secondCondition = secondRowValues.includes(
              secondSearchValue.toLowerCase()
            );

            if (selectedRadioValue === "and") {
              return firstCondition && secondCondition;
            } else if (selectedRadioValue === "or") {
              return firstCondition || secondCondition;
            }
            return true;
          });

          if (output.length === 0) {
            toast.error("No results found. Showing all data.", {
              autoClose: 2000,
            });
            output = tableData;
          }
        }
        // eslint-disable-next-line no-dupe-else-if
      } else if (headerForSearch === "all" && secondHeaderForSearch === "all") {
        if (!selectedRadioValue) {
          toast.error("Please select AND or OR condition first!", {
            autoClose: 2000,
          });
          output = [...tableData];
        } else {
          const searchCriteria = (rowData) => {
            const allRowValues = Object.values(rowData).join(" ").toLowerCase();

            const firstCondition = allRowValues.includes(
              searchValue.toLowerCase()
            );
            const secondCondition = allRowValues.includes(
              secondSearchValue.toLowerCase()
            );

            return selectedRadioValue === "and"
              ? firstCondition && secondCondition
              : firstCondition || secondCondition;
          };

          output = tableData.filter(searchCriteria);

          if (output.length === 0) {
            toast.error("No results found. Showing all data.", {
              autoClose: 2000,
            });
            output = tableData;
          }
        }
      } else if (
        headerForSearch !== "all" &&
        secondHeaderForSearch !== "all" &&
        headerForSearch === secondHeaderForSearch
      ) {
        if (!selectedRadioValue) {
          toast.error("Please select AND or OR condition first!", {
            autoClose: 2000,
          });
          output = [...tableData];
        } else {
          output = tableData.filter((rowData) => {
            const specificRowValue = (rowData[headerForSearch] ?? "")
              .toString()
              .toLowerCase();

            const firstCondition = specificRowValue.includes(
              searchValue.toLowerCase()
            );
            const secondCondition = specificRowValue.includes(
              secondSearchValue.toLowerCase()
            );

            if (selectedRadioValue === "and") {
              return firstCondition && secondCondition;
            } else if (selectedRadioValue === "or") {
              return firstCondition || secondCondition;
            }
            return true;
          });

          if (output.length === 0) {
            toast.error("No results found. Showing all data.", {
              autoClose: 2000,
            });
            output = tableData;
          }
        }
      } else if (
        headerForSearch !== "all" &&
        secondHeaderForSearch !== "all" &&
        headerForSearch !== secondHeaderForSearch
      ) {
        output = tableData.filter((rowData) => {
          const firstHeaderValue = (rowData[headerForSearch] ?? "")
            .toString()
            .toLowerCase();
          const secondHeaderValue = (rowData[secondHeaderForSearch] ?? "")
            .toString()
            .toLowerCase();

          if (selectedRadioValue === "and") {
            return (
              firstHeaderValue.includes(searchValue.toLowerCase()) &&
              secondHeaderValue.includes(secondSearchValue.toLowerCase())
            );
          } else if (selectedRadioValue === "or") {
            return (
              firstHeaderValue.includes(searchValue.toLowerCase()) ||
              secondHeaderValue.includes(secondSearchValue.toLowerCase())
            );
          }
          return true;
        });

        if (output.length === 0) {
          toast.error("No results found. Showing all data.", {
            autoClose: 2000,
          });
          output = tableData;
        }
      }

      setSearchedData(output);
    },
    [
      headerForSearch,
      searchValue,
      secondHeaderForSearch,
      secondSearchValue,
      selectedRadioValue,
      tableData,
      selectedRowData,
    ]
  );

  useEffect(() => {
    const dateNow = new Date();
    const formattedDate = dateNow.toISOString().slice(0, 19).replace("T", " ");
    setCurrentDateWithTime(formattedDate);
  }, []);

  useEffect(() => {
    if (savedSuccess) {
      const timeoutId = setTimeout(() => {
        setSavedSuccess(false);
      }, 3000);

      return () => clearTimeout(timeoutId);
    }
  }, [savedSuccess]);

  // * for delete box
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const handleDialogOpen = () => {
    setOpenDeleteDialog((prev) => !prev);
  };

  // * accept auto
  const handleAcceptAuto = async () => {
    try {
      const filteredRows = selectedRowData.filter(
        (row) => getRowClass(row, "prominence", "tone", "subject") === "accept"
      );
      if (!filteredRows.length) {
        toast(
          "To save, ensure that QC2 is not done and QC3 is done, or check tone, subject, and prominence."
        );

        return;
      }
      const data = filteredRows.map((item) => ({
        socialFeedId: item.socialFeedId,
        companyId: item.companyId,
        ...item,
      }));

      const response = await axiosInstance.post("/updateQc2Online", data);
      if (response.data.processStatus.statusCode === 1) {
        const logData = response.data.processStatus.logData || {};
        const successCount = logData.success?.length || 0;
        const errorCount = logData.errors?.length || 0;

        if (successCount > 0) {
          snack.success(`${successCount} Records updated.`);
          fetchMainTableData();
        }

        if (errorCount > 0) {
          snack.error(`${errorCount} Records not updated.`);
        }

        setSelectedRowData([]);
      }
    } catch (error) {
      console.log(error);
      snack.error("Something went wrong.");
    }
  };

  // * cell edit actions
  const [cellEdit, setCellEdit] = useState("");
  const [actionType, setActionType] = useState("");

  // data for dump
  let dumpData = searchedData.length ? searchedData : tableData;

  return (
    <Box>
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 1, p: 0.5 }}
        component={"form"}
        onSubmit={handleSearch}
      >
        {/* first find */}
        <FirstFind
          classes={classes}
          headerForSearch={headerForSearch}
          handleTableSearchUsingHeader={handleTableSearchUsingHeader}
        />
        {/* searchfield for the searching tableData */}
        <TextFields
          placeholder={"Find Text"}
          value={searchValue}
          setValue={setSearchValue}
          width="200"
        />
        {/* radio button */}
        <TableRadio
          selectedRadioValue={selectedRadioValue}
          handleChange={handleChange}
        />
        {/* second find */}
        <SecondFind
          classes={classes}
          secondHeaderForSearch={secondHeaderForSearch}
          handleSecondSearchUsingHeader={handleSecondSearchUsingHeader}
          headerForSearch={headerForSearch}
        />
        <TextFields
          placeholder={"Find Text"}
          value={secondSearchValue}
          setValue={setSecondSearchValue}
        />
        <Button
          variant="contained"
          size="small"
          startIcon={<Search />}
          type="submit"
        >
          Find
        </Button>
        <ExportButton
          data={dumpData}
          filename={getSafeFilename(selectedClient)}
        />
        <IconButton
          onClick={fetchMainTableData}
          color="primary"
          disabled={tableDataLoading}
        >
          <AutorenewIcon />
        </IconButton>
        <CellSettings
          cellEdit={cellEdit}
          setCellEdit={setCellEdit}
          actionType={actionType}
          setActionType={setActionType}
        />
      </Box>
      <Divider />

      <MainTable
        searchedData={searchedData}
        selectedRowData={selectedRowData}
        setSelectedRowData={setSelectedRowData}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        setSortDirection={setSortDirection}
        setSortColumn={setSortColumn}
        tableData={tableData}
        updatedRows={updatedRows}
        highlightUpdatedRows={highlightUpdatedRows}
        setTableData={setTableData}
        selectedClient={selectedClient}
        tableLoading={tableDataLoading}
        sortLoading={sortLoading}
        setUpdatedRows={setUpdatedRows}
        setHighlightedUpdatedRows={setHighlightUpdatedRows}
        setSearchedData={setSearchedData}
        setDifferData={setDifferData}
      />
      <ApplyFilter setFilterBoxState={setFilterBoxState}>
        <ApplyFilterComp
          applyLoading={applyLoading}
          handleAcceptAuto={handleAcceptAuto}
          handleApplyChanges={handleApplyChanges}
          handleDialogOpen={handleDialogOpen}
          postingLoading={postingLoading}
          handlePostData={() =>
            handlePostData(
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
            )
          }
          totalRecords={dumpData}
          selectedRowData={selectedRowData}
          category={category}
          setCategory={setCategory}
          prominence={prominence}
          setProminence={setProminence}
          editRow={editRow}
          editValue={editValue}
          filterBoxState={filterBoxState}
          handleEditRowChange={handleEditRowChange}
          reportingTone={reportingTone}
          setReportingTone={setReportingTone}
          subject={subject}
          setSubject={setSubject}
          customSubjects={customSubjects}
          setCustomSubjects={setCustomSubjects}
          setEditValue={setEditValue}
          classes={classes}
        />
      </ApplyFilter>
      <Delete
        open={openDeleteDialog}
        setOpen={setOpenDeleteDialog}
        selectedArticles={selectedRowData}
        setSelectedArticles={setSelectedRowData}
        qc2PrintTableData={tableData}
        setQc2PrintTableData={setTableData}
      />
    </Box>
  );
};

ResearchTable.propTypes = {
  tableDataLoading: PropTypes.bool.isRequired,
  tableData: PropTypes.array.isRequired,
  setTableData: PropTypes.func.isRequired,
  selectedClient: PropTypes.string,
  handleSearch: PropTypes.func,
};
export default ResearchTable;
