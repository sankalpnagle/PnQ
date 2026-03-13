/* eslint-disable react-hooks/exhaustive-deps */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";

// *constants
import { formattedDate, formattedNextDay } from "../../constants/dates";

import FilterDialog from "../../@core/global-filter/FilterDialog";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import useSettings from "../../hooks/useSettings";
import useFetchTableData from "../../screen-components/qc1/onlinePage/hook/useFetchQC1OnlineData";
import AccordionActions from "../../screen-components/qc1/onlinePage/components/Actions";
import { handleUnGroup } from "../../screen-components/qc1/onlinePage/actions/handleUnGroup";
import { handleSaveManualEditedCells } from "../../screen-components/qc1/onlinePage/actions/handleSaveManualEditedCells";
import CompanyCaution from "../../@core/CompanyCaution";

// * lazy
const EditDialog = React.lazy(
  () => import("../../screen-components/qc1/onlinePage/edit-dialog/EditDialog"),
);
const MainTable = React.lazy(
  () => import("../../screen-components/qc1/onlinePage/MainTable"),
);
const CustomAccordionDetails = React.lazy(
  () =>
    import("../../screen-components/qc1/onlinePage/components/SearchFilters"),
);
const GroupUnGroupModal = React.lazy(
  () => import("../../screen-components/qc1/onlinePage/Group&Ungroup"),
);
const AddCompaniesModal = React.lazy(
  () => import("../../screen-components/qc1/components/AddCompanyModal"),
);

const Online = () => {
  // * saved date or client (related front-end only)
  const {
    selectedClient: myClient,
    dates,
    autoFetchArticles,
    qcDefaults,
  } = useSettings();

  // * state variables for search data
  const [selectedClient, setSelectedClient] = useState(
    myClient?.clientId || "",
  );
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedDateType, setSelectedDateType] = useState("article");
  const [fromDate, setFromDate] = useState(dates?.startDate || formattedDate);
  const [dateNow, setDateNow] = useState(dates?.endDate || formattedNextDay);
  const [isQc1Done, setIsQc1Done] = useState(qcDefaults?.qc1Online || "0");
  const [qc1By, setQc1By] = useState([]);
  const [publications, setPublications] = useState([]);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [isImage, setIsImage] = useState(0);
  const [isVideo, setIsVideo] = useState(0);
  const [headOrSummary, setHeadOrSummary] = useState("");
  const [bodySearch, setBodySearch] = useState(false);
  const [link, setLink] = useState("");
  const [socialFeedId, setSocialFeedId] = useState("");
  const [includeText, setIncludeText] = useState(false);
  const [classification, setClassification] = useState("");
  const [withChildren, setWithChildren] = useState("N");
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedMediaType, setSelectedMediaType] = useState([]);
  const [qc3Status, setQc3Status] = useState(false);

  const [selectedItems, setSelectedItems] = useState([]);

  const {
    tableData,
    setSortedFilteredRows,
    setTableData,
    tableDataLoading,
    sortedFilteredRows,
    fetchTableData,
    summaryWise,
  } = useFetchTableData({
    fromDate,
    dateNow,
    selectedDateType,
    selectedClient,
    selectedCompanies,
    publications,
    selectedLanguages,
    selectedCountries,
    headOrSummary,
    bodySearch,
    qc1By,
    link,
    isQc1Done,
    isImage,
    isVideo,
    socialFeedId,
    includeText,
    classification,
    withChildren,
    selectedTags,
    selectedMediaType,
    qc3Status,
  });

  const hasInitializedRef = useRef(false);

  // * setting up global client
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (myClient?.clientId) setSelectedClient(myClient.clientId);
  }, [myClient?.clientId]);

  useEffect(() => {
    if (autoFetchArticles !== "on") return;
    fetchTableData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetchArticles]);

  //  * edit dialog
  const [open, setOpen] = useState(false);
  const [articleNumber, setArticleNumber] = useState(0);

  const handleRowClick = (row, rowNumber) => {
    setOpen((prev) => !prev);
    setArticleNumber(rowNumber);
  };

  // * row selection modal
  const [selectionModal, setSelectionModal] = useState([]);

  const handleSelectionChange = (ids) => {
    const selectedItem = ids.map((index) => tableData[index]);
    setSelectedItems(selectedItem);
    setSelectionModal(ids);
  };

  //* Group modal
  const [openGroupModal, setOpenGroupModal] = useState(false);
  const handleGroupModalOpen = () => {
    setOpenGroupModal(true);
  };

  // * un-group selected items
  const [unGroupLoading, setUnGroupLoading] = useState(false);

  const handleUnGroupParent = async () => {
    await handleUnGroup(
      selectedItems,
      setUnGroupLoading,
      setSelectedItems,
      setSelectionModal,
      fetchTableData,
    );
  };

  // * saving the edited cells
  const [saveLoading, setSaveLoading] = useState(false);
  const [hasUnsavedRows, setHasUnsavedRows] = useState(false);
  const unsavedChangesRef = useRef({
    unsavedRows: {},
    rowsBeforeChange: {},
  });

  const processRowUpdate = useCallback((newRow, oldRow) => {
    const rowId = newRow.socialFeedId;

    unsavedChangesRef.current.unsavedRows[rowId] = newRow;

    if (!unsavedChangesRef.current.rowsBeforeChange[rowId]) {
      unsavedChangesRef.current.rowsBeforeChange[rowId] = oldRow;
    }

    setHasUnsavedRows(true);

    return newRow;
  }, []);

  const changedRows = unsavedChangesRef.current.unsavedRows;
  const rowsBeforeChange = unsavedChangesRef.current.rowsBeforeChange;
  const handleSaveManualEditedCellsParent = async (qcType) => {
    await handleSaveManualEditedCells(
      changedRows,
      setSaveLoading,
      rowsBeforeChange,
      unsavedChangesRef,
      fetchTableData,
      setHasUnsavedRows,
      qcType,
    );
  };

  // * highlight edit rows
  const getRowClassName = (params) => {
    if (unsavedChangesRef.current.unsavedRows[params.row.socialFeedId]) {
      return "highlight-row";
    }

    if (params.row.qc3Status === true) {
      return "qc3-true";
    }

    return "";
  };

  const isShowSecondAccordion =
    selectedItems.length ||
    Object.keys(unsavedChangesRef.current.unsavedRows).length > 0;

  // * add companies
  const [openAddCompanies, setOpenAddCompanies] = useState(false);

  // * data for edit dialog
  const [multipleEditOpen, setMultipleEditOpen] = useState(false);
  const dataForEditDialog = sortedFilteredRows.length
    ? sortedFilteredRows
    : tableData;

  const isFiltered = !!sortedFilteredRows.length;
  const isSummaryWiseDisabled =
    !selectedClient && !myClient?.clientId && !selectedCompanies.length;

  const clientState = {
    selectedClient,
    setSelectedClient,
    selectedCompanies,
    setSelectedCompanies,
  };

  const dateState = {
    selectedDateType,
    setSelectedDateType,
    fromDate,
    setFromDate,
    dateNow,
    setDateNow,
  };

  const qcState = {
    isQc1Done,
    setIsQc1Done,
    qc1By,
    setQc1By,
    qc3Status,
    setQc3Status,
  };

  const languageState = {
    selectedLanguages,
    setSelectedLanguages,
    selectedCountries,
    setSelectedCountries,
    publications,
    setPublications,
  };

  const mediaState = {
    isImage,
    setIsImage,
    isVideo,
    setIsVideo,
    headOrSummary,
    setHeadOrSummary,
    bodySearch,
    setBodySearch,
    link,
    setLink,
    socialFeedId,
    setSocialFeedId,
    selectedMediaType,
    setSelectedMediaType,
  };

  const tableState = {
    tableDataLoading,
    fetchTableData,
    setTableData,
    setSelectionModal,
  };

  const textClassificationState = {
    includeText,
    setIncludeText,
    classification,
    setClassification,
    withChildren,
    setWithChildren,
  };

  return (
    <Box mx={2}>
      <FilterDialog buttonPosition={{ top: 100, right: 16 }}>
        <CompanyCaution />
        <CustomAccordionDetails
          clientState={clientState}
          dateState={dateState}
          qcState={qcState}
          languageState={languageState}
          mediaState={mediaState}
          tableState={tableState}
          textClassificationState={textClassificationState}
          tagState={{
            selectedTags,
            setSelectedTags,
          }}
        />
      </FilterDialog>
      <AccordionActions
        handleGroupModalOpen={handleGroupModalOpen}
        handleUnGroup={handleUnGroupParent}
        isShowSecondAccordion={isShowSecondAccordion}
        setMultipleEditOpen={setMultipleEditOpen}
        unGroupLoading={unGroupLoading}
        setOpenAddCompanies={setOpenAddCompanies}
      />
      {(unGroupLoading || saveLoading) && <LinearIndeterminate />}
      <MainTable
        tableData={tableData}
        tableDataLoading={tableDataLoading}
        selectionModal={selectionModal}
        setSelectionModal={setSelectionModal}
        handleSelectionChange={handleSelectionChange}
        handleRowClick={handleRowClick}
        getRowClassName={getRowClassName}
        processRowUpdate={processRowUpdate}
        sortedFilteredRows={sortedFilteredRows}
        setSortedFilteredRows={setSortedFilteredRows}
        handleSave={handleSaveManualEditedCellsParent}
        handleFetchMainData={fetchTableData}
        summaryWise={summaryWise}
        isSummaryWiseDisabled={isSummaryWiseDisabled}
        selectedClient={selectedClient}
      />
      <EditDialog
        open={open}
        setOpen={setOpen}
        rowData={open ? dataForEditDialog : []}
        rowNumber={articleNumber}
        setRowNumber={setArticleNumber}
        isFiltered={isFiltered}
        clientId={selectedClient}
      />

      <EditDialog
        open={multipleEditOpen}
        setOpen={setMultipleEditOpen}
        rowData={multipleEditOpen ? selectedItems : []}
        setSelectedItems={multipleEditOpen ? setSelectedItems : () => { }}
        setSelectionModal={multipleEditOpen ? setSelectionModal : () => { }}
        rowNumber={articleNumber || 0}
        setRowNumber={setArticleNumber}
        isFiltered={false}
        isMultipleArticles={true}
        clientId={selectedClient}
      />

      <GroupUnGroupModal
        openGroupModal={openGroupModal}
        setOpenGroupModal={setOpenGroupModal}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        setSelectionModal={setSelectionModal}
        groupOrUnGroup="group"
        fetchMainData={fetchTableData}
      />
      {/* Combine for print & online */}
      <AddCompaniesModal
        open={openAddCompanies}
        setOpen={setOpenAddCompanies}
        selectedRows={selectedItems}
        screen={"online"}
        setSelectionModal={setSelectionModal}
        clientId={selectedClient}
      />
    </Box>
  );
};

export default Online;
