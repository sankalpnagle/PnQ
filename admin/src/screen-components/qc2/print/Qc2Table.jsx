import PropTypes from "prop-types";
import React, { useState } from "react";
import { FindSection } from "./find-section/FindSection";

// * components
import { Box, Divider } from "@mui/material";
import LinearIndeterminate from "../../../@core/LinearProgressBar";
import CircularProgressBar from "../../../@core/CircularProgressBar";
import ReactVirtualizedTable from "./VirtualTable";
import QC3Modal from "../../../components/qc3/QC3Modal";

// * lazy
const EditModal = React.lazy(() => import("./editModal/editModal"));
const EditSection = React.lazy(() => import("./edit-section/EditSection"));

const Qc2Table = ({
  isTableDataLoading,
  qc2PrintTableData,
  setQc2PrintTableData,
  setRetrieveAfterSave,

  // data states
  searchedData,
  setSearchedData,
  highlightRows,
  setHighlightRows,
  differData,
  setDifferData,
  updatedData,
  setUpdatedData,
  selectedItems,
  setSelectedItems,
  selectedClient,
  handleSearchPrintData,
}) => {
  const [selectedArticle, setSelectedArticle] = useState(null);

  // loading states
  const [tableLoading, setTableLoading] = useState(false);
  const [sortedColumn, setSortedColumn] = useState(null);
  const [sortedAscending, setSortedAscending] = useState(true);
  const [sortLoading, setSortLoading] = useState(false);

  const handleMasterCheckboxChange = () => {
    const allSearchedSelected = selectedItems.length === dataToRender.length;
    if (allSearchedSelected) {
      setSelectedItems((prevSelectedRows) =>
        prevSelectedRows.filter(
          (row) =>
            !dataToRender.some(
              (searchedRow) =>
                searchedRow.articleId === row.articleId &&
                searchedRow.companyId === row.companyId
            )
        )
      );
    } else {
      setSelectedItems((prevSelectedRows) => [
        ...prevSelectedRows,
        ...dataToRender.filter(
          (searchedRow) =>
            !prevSelectedRows.some(
              (selectedRow) =>
                selectedRow.articleId === searchedRow.articleId &&
                selectedRow.companyId === searchedRow.companyId
            )
        ),
      ]);
    }
  };

  const handleCheckboxChange = (item) => {
    setSelectedItems((prev) => {
      const isSelected = prev.some(
        (row) =>
          row.articleId === item.articleId && row.companyId === item.companyId
      );
      if (isSelected) {
        return prev.filter(
          (row) =>
            !(
              row.articleId === item.articleId &&
              row.companyId === item.companyId
            )
        );
      } else {
        return [...prev, item];
      }
    });
  };

  const sortTableData = (header) => {
    setSortLoading(true);
    setSortedColumn(header);
    setSortedAscending((prev) => (header === sortedColumn ? !prev : true));
    const data = searchedData.length > 0 ? searchedData : qc2PrintTableData;

    if (data.length > 0) {
      const sortedData = [...data].sort((a, b) => {
        const valueA =
          typeof a[header] === "string" ? a[header] : String(a[header]);
        const valueB =
          typeof b[header] === "string" ? b[header] : String(b[header]);

        if (isNaN(valueA) || isNaN(valueB)) {
          return sortedAscending
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA);
        } else {
          return sortedAscending ? valueA - valueB : valueB - valueA;
        }
      });

      if (searchedData.length > 0) {
        setSearchedData(sortedData);
      } else {
        setQc2PrintTableData(sortedData);
      }
    }
    setSortLoading(false);
  };

  const dataToRender =
    searchedData.length > 0 ? searchedData : qc2PrintTableData;

  //for edit modal
  const [open, setOpen] = useState(false);
  const [editedSingleArticle, setEditedSingleArticle] = useState(null);
  const [openQC3, setOpenQC3] = useState(false);

  const handleCloseQC3 = () => {
    setOpenQC3((prev) => !prev);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedArticle(null);
    setEditedSingleArticle(null);
  };

  const tableRowClick = (item) => {
    setOpen(true);
    setSelectedArticle((prev) => (prev === item ? null : item));
  };

  const setFunction = searchedData.length
    ? setSearchedData
    : setQc2PrintTableData;
  return (
    <Box>
      <FindSection
        selectedClient={selectedClient}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        qc2PrintTableData={qc2PrintTableData}
        setQc2PrintTableData={setQc2PrintTableData}
        searchedData={searchedData}
        setSearchedData={setSearchedData}
        setTableLoading={setTableLoading}
        handleSearchPrintData={handleSearchPrintData}
        tableLoading={isTableDataLoading}
      />
      <Divider />
      <EditSection
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        qc2PrintTableData={qc2PrintTableData}
        setQc2PrintTableData={setQc2PrintTableData}
        searchedData={searchedData}
        setSearchedData={setSearchedData}
        highlightRows={highlightRows}
        setHighlightRows={setHighlightRows}
        setRetrieveAfterSave={setRetrieveAfterSave}
        selectedArticle={selectedArticle}
        updatedData={updatedData}
        setUpdatedData={setUpdatedData}
        differData={differData}
        setDifferData={setDifferData}
      />
      {sortLoading && <LinearIndeterminate />}
      {isTableDataLoading || tableLoading ? (
        <CircularProgressBar />
      ) : (
        <ReactVirtualizedTable
          rows={dataToRender}
          handleMasterCheckboxChange={handleMasterCheckboxChange}
          handleRowSelect={handleCheckboxChange}
          handleSort={sortTableData}
          selectedRowData={selectedItems}
          tableRowClick={tableRowClick}
          highlightRows={highlightRows}
          setDifferData={setDifferData}
          setHighlightedUpdatedRows={setHighlightRows}
          setTableData={setFunction}
          setUpdatedRows={setUpdatedData}
        />
      )}

      <EditModal
        open={open}
        handleClose={handleClose}
        selectedArticle={selectedArticle}
        editedSingleArticle={editedSingleArticle}
        setEditedSingleArticle={setEditedSingleArticle}
        tableData={qc2PrintTableData}
        setTableData={setQc2PrintTableData}
        selectedClient={selectedClient}
      />
      <QC3Modal
        open={openQC3}
        handleClose={handleCloseQC3}
        selectedArticle={selectedArticle}
        type="print"
      />
    </Box>
  );
};
Qc2Table.propTypes = {
  isTableDataLoading: PropTypes.bool,
  qc2PrintTableData: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
  setQc2PrintTableData: PropTypes.func.isRequired,
  setRetrieveAfterSave: PropTypes.func,
  searchedData: PropTypes.array.isRequired,
  setSearchedData: PropTypes.func.isRequired,
  highlightRows: PropTypes.array.isRequired,
  setHighlightRows: PropTypes.func.isRequired,
  differData: PropTypes.array.isRequired,
  setDifferData: PropTypes.func.isRequired,
  updatedData: PropTypes.array.isRequired,
  setUpdatedData: PropTypes.func.isRequired,
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  selectedClient: PropTypes.object,
  handleSearchPrintData: PropTypes.func,
};
export default Qc2Table;
