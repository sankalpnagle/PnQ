import React, { useCallback, useState } from "react";
import PropTypes from "prop-types";
import UploadDialog from "../editArticle/UploadDialog";
import QC3Modal from "../qc3/QC3Modal";
import ReactVirtualizedTable from "./VirtualTable";
import CircularProgressBar from "../../@core/CircularProgressBar";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import { Box } from "@mui/material";

const MainTable = ({
  tableData,
  searchedData,
  selectedRowData,
  setSelectedRowData,
  sortColumn,
  // sortDirection,
  setSortDirection,
  setSortColumn,
  highlightUpdatedRows,
  setTableData,
  selectedClient,
  tableLoading,
  sortLoading,
  setUpdatedRows,
  setHighlightedUpdatedRows,
  setSearchedData,
  setDifferData,
}) => {
  const handleMasterCheckboxChange = () => {
    const allSelected = selectedRowData.length === tableData.length;

    if (searchedData.length > 0) {
      const allSearchedSelected =
        selectedRowData.length === searchedData.length;

      if (allSearchedSelected) {
        // If all rows in searchedData are already selected, remove them from selectedRowData
        setSelectedRowData((prevSelectedRows) =>
          prevSelectedRows.filter(
            (row) =>
              !searchedData.some(
                (searchedRow) =>
                  searchedRow.social_feed_id === row.social_feed_id
              )
          )
        );
      } else {
        // Add all rows in searchedData to selectedRowData
        setSelectedRowData((prevSelectedRows) => [
          ...prevSelectedRows,
          ...searchedData.filter(
            (searchedRow) =>
              !prevSelectedRows.some(
                (selectedRow) =>
                  selectedRow.social_feed_id === searchedRow.social_feed_id
              )
          ),
        ]);
      }
    } else {
      // Toggle selection for all rows in tableData
      setSelectedRowData(allSelected ? [] : [...tableData]);
    }
  };

  const handleSort = (clickedHeader) => {
    if (sortColumn === clickedHeader) {
      setSortDirection((prevSortDirection) =>
        prevSortDirection === "asc" ? "desc" : "asc"
      );
    } else {
      setSortColumn(clickedHeader);
      setSortDirection("asc");
    }
  };

  //for edit modal
  const [open, setOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);

  // qc3
  const [qc3Open, setQc3Open] = useState(false);

  const handleCloseQC3 = () => {
    setQc3Open(false);
    setSelectedArticle(null);
  };

  const tableRowClick = (item) => {
    setOpen(true);
    setSelectedArticle((prev) => (prev === item ? null : item));
  };
  const handleClose = () => {
    setOpen(false);
    setSelectedArticle(null);
  };

  const dataToRender = searchedData.length > 0 ? searchedData : tableData;
  const setFunction = searchedData.length ? setSearchedData : setTableData;

  const handleRowSelect = useCallback(
    (rowData) => {
      setSelectedRowData((prevSelectedRows) => {
        if (!Array.isArray(prevSelectedRows)) {
          prevSelectedRows = [];
        }

        const isSelected = prevSelectedRows.some((row) => row === rowData);

        if (isSelected) {
          return prevSelectedRows.filter((row) => row !== rowData);
        } else {
          if (searchedData.length > 0) {
            if (searchedData.includes(rowData)) {
              return [...prevSelectedRows, rowData];
            }
          } else {
            return [...prevSelectedRows, rowData];
          }
        }
        return prevSelectedRows;
      });
    },
    [searchedData, setSelectedRowData]
  );

  return (
    <Box sx={{ position: "relative", mt: 1 }}>
      {sortLoading && <LinearIndeterminate />}
      {tableLoading ? (
        <CircularProgressBar />
      ) : (
        <ReactVirtualizedTable
          rows={dataToRender || []}
          selectedRowData={selectedRowData}
          handleMasterCheckboxChange={handleMasterCheckboxChange}
          highlightUpdatedRows={highlightUpdatedRows}
          handleRowSelect={handleRowSelect}
          handleSort={handleSort}
          tableRowClick={tableRowClick}
          setTableData={setFunction}
          setUpdatedRows={setUpdatedRows}
          setHighlightedUpdatedRows={setHighlightedUpdatedRows}
          setDifferData={setDifferData}
        />
      )}

      <UploadDialog
        open={open}
        handleClose={handleClose}
        selectedRow={selectedArticle}
        selectedClient={selectedClient}
      />
      <QC3Modal
        open={qc3Open}
        handleClose={handleCloseQC3}
        selectedArticle={selectedArticle}
        type="online"
      />
    </Box>
  );
};
MainTable.propTypes = {
  tableData: PropTypes.array,
  selectedRowData: PropTypes.array,
  sortColumn: PropTypes.string,
  searchedData: PropTypes.array,
  setSelectedRowData: PropTypes.func,
  setSortDirection: PropTypes.func,
  setSortColumn: PropTypes.func,
  highlightUpdatedRows: PropTypes.array,
  selectedClient: PropTypes.string,
  tableLoading: PropTypes.bool,
  setTableData: PropTypes.func,
  sortLoading: PropTypes.bool,
  setUpdatedRows: PropTypes.func,
  setHighlightedUpdatedRows: PropTypes.func,
  setSearchedData: PropTypes.func,
  setDifferData: PropTypes.func,
};
export default React.memo(MainTable);
