import { useState } from "react";
import { makeStyles } from "@mui/styles";
import { Box, Button, IconButton } from "@mui/material";
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import AutorenewIcon from "@mui/icons-material/Autorenew";

// * components
import FirstFind from "../../../../components/research-dropdowns/table-dropdowns/FirstFind";
import TableRadio from "../../../../components/table-radio/TableRadio";
import SecondFind from "../../../../components/research-dropdowns/table-dropdowns/SecondFind";
import ExportButton from "../../../../@core/ExportButton";
import { getSafeFilename } from "../../../../utils/getSafeFileName";
import CellSettings from "../../../../components/research-components/CellSettings";
import TextFields from "../../../../components/TextFields/TextField";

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
export const FindSection = ({
  selectedClient,
  selectedItems,
  setSelectedItems,
  qc2PrintTableData,
  searchedData,
  setSearchedData,
  setTableLoading,
  handleSearchPrintData,
  tableLoading,
}) => {
  const classes = useStyles();
  const [headerForSearch, setHeaderForSearch] = useState("");
  const [secondHeaderForSearch, setSecondHeaderForSearch] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [secondSearchValue, setSecondSearchValue] = useState("");
  const [selectedRadioValue, setSelectedRadioValue] = useState(null);

  const handleTableHeaderForSearch = (e) => {
    setHeaderForSearch(e.target.value);
  };
  const handleSecondTableHeaderForSearch = (e) => {
    setSecondHeaderForSearch(e.target.value);
  };
  const handleRadioChange = (event) => {
    if (!headerForSearch) {
      toast.error("Please Select a Header first", {
        autoClose: 2000,
      });
      return;
    }
    setSelectedRadioValue(event.target.value);
  };
  const handleSearch = (e) => {
    e.preventDefault();
    if (selectedItems.length > 0) {
      let userChoice = confirm("Do you want to uncheck previous selection?");

      if (userChoice) {
        setSelectedItems([]);
      }
    }
    setTableLoading(true);
    let output = [];

    if (headerForSearch === "all") {
      // Search across all data
      output = qc2PrintTableData.filter((rowData) => {
        const allRowValues = Object.values(rowData).join(" ").toLowerCase();
        return allRowValues.includes(searchValue.toLowerCase());
      });

      if (output.length === 0) {
        output = qc2PrintTableData;
        toast.error("No results found. Showing all data.", {
          autoClose: 2000,
        });
      }
    } else if (headerForSearch !== "all" && !secondHeaderForSearch) {
      // Implement logic for searching within a specific header when only one header is chosen
      output = qc2PrintTableData.filter((rowData) => {
        const specificRowValue = (rowData[headerForSearch] ?? "")
          .toString()
          .toLowerCase();
        return specificRowValue.includes(searchValue.toLowerCase());
      });

      if (output.length === 0) {
        toast.error("No results found. Showing all data.", {
          autoClose: 2000,
        });
        output = qc2PrintTableData; // Show all data when no matching rows are found
      }
    } else if (headerForSearch !== "all" && secondHeaderForSearch === "all") {
      if (!selectedRadioValue) {
        // No AND or OR condition selected
        toast.error("Please select AND or OR condition first!", {
          autoClose: 2000,
        });
        output = [...qc2PrintTableData];
      } else {
        output = qc2PrintTableData.filter((rowData) => {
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
          return true; // Include all rows if no condition is selected
        });

        if (output.length === 0) {
          toast.error("No results found. Showing all data.", {
            autoClose: 2000,
          });
          output = qc2PrintTableData; // Show all data when no matching rows are found
        }
      }
      // eslint-disable-next-line no-dupe-else-if
    } else if (headerForSearch === "all" && secondHeaderForSearch === "all") {
      if (!selectedRadioValue) {
        toast.error("Please select AND or OR condition first!", {
          autoClose: 2000,
        });
        output = [...qc2PrintTableData];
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

        output = qc2PrintTableData.filter(searchCriteria);

        if (output.length === 0) {
          toast.error("No results found. Showing all data.", {
            autoClose: 2000,
          });
          output = qc2PrintTableData;
        }
      }
    } else if (
      headerForSearch !== "all" &&
      secondHeaderForSearch !== "all" &&
      headerForSearch === secondHeaderForSearch
    ) {
      if (!selectedRadioValue) {
        // No AND or OR condition selected
        toast.error("Please select AND or OR condition first!", {
          autoClose: 2000,
        });
        output = [...qc2PrintTableData];
      } else {
        output = qc2PrintTableData.filter((rowData) => {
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
          output = qc2PrintTableData;
        }
      }
    } else if (
      headerForSearch !== "all" &&
      secondHeaderForSearch !== "all" &&
      headerForSearch !== secondHeaderForSearch
    ) {
      output = qc2PrintTableData.filter((rowData) => {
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
        output = qc2PrintTableData;
      }
    }

    setSearchedData(output);
    setTableLoading(false);
  };

  // * cell edit actions
  const [cellEdit, setCellEdit] = useState("");
  const [actionType, setActionType] = useState("");

  // data for dump
  let dumpData = searchedData.length ? searchedData : qc2PrintTableData;
  return (
    <Box
      component={"form"}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        p: 0.5,
        boxShadow: 1,
      }}
      noValidate
      onSubmit={handleSearch}
    >
      <FirstFind
        classes={classes}
        headerForSearch={headerForSearch}
        handleTableSearchUsingHeader={handleTableHeaderForSearch}
        screen={"print"}
      />
      <TextFields
        placeholder="Find Text"
        value={searchValue}
        setValue={setSearchValue}
      />
      <TableRadio
        selectedRadioValue={selectedRadioValue}
        handleChange={handleRadioChange}
      />
      <SecondFind
        classes={classes}
        secondHeaderForSearch={secondHeaderForSearch}
        handleSecondSearchUsingHeader={handleSecondTableHeaderForSearch}
        headerForSearch={headerForSearch}
        screen={"print"}
      />
      <TextFields
        placeholder="Find Text"
        value={secondSearchValue}
        setValue={setSecondSearchValue}
      />
      <Button variant="contained" size="small" type="submit">
        Find
      </Button>
      <ExportButton
        data={dumpData}
        filename={getSafeFilename(selectedClient?.clientId)}
      />
      <IconButton
        onClick={handleSearchPrintData}
        disabled={tableLoading}
        color="primary"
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
  );
};
FindSection.propTypes = {
  selectedClient: PropTypes.shape({
    clientId: PropTypes.string.isRequired,
    clientName: PropTypes.string.isRequired,
  }).isRequired,

  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  qc2PrintTableData: PropTypes.array.isRequired,
  searchedData: PropTypes.array.isRequired,
  setSearchedData: PropTypes.func.isRequired,
  setTableLoading: PropTypes.func.isRequired,
  handleSearchPrintData: PropTypes.func,
  tableLoading: PropTypes.bool,
};
