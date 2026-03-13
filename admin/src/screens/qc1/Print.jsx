import React, { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Box } from "@mui/material";
import { useGridApiRef } from "@mui/x-data-grid";
import { makeStyles } from "@mui/styles";
import { formattedDate, formattedNextDay } from "../../constants/dates";
// * constants
import { qc1Array } from "../../constants/dataArray";
import axiosInstance from "../../../axiosConfig";
import FilterDialog from "../../@core/global-filter/FilterDialog";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import useSettings from "../../hooks/useSettings";
import useStore from "../../store/store";
import useFetchListArticleByQC1Print from "../../screen-components/qc1/printPage/hook/useFetchQc1PrintData";
import { fetchSimilarArticles } from "../../screen-components/qc1/printPage/actions/fetchSimilarArticles";
import { handleSaveManualEdit } from "../../screen-components/qc1/printPage/actions/handleSaveManualEdit";
import CompanyCaution from "../../@core/CompanyCaution";
import useQc1ButtonPermissions from "../../screen-components/qc1/hook/useQc1ButtonPermissions";
import { formatMediaDate } from "../../utils/formatMediaDate";

const SearchFilters = React.lazy(
  () =>
    import("../../screen-components/qc1/printPage/components/SearchFilters"),
);
const EditDialog = React.lazy(
  () => import("../../screen-components/qc1/printPage/EditDialog"),
);
const AddCompaniesModal = React.lazy(
  () => import("../../screen-components/qc1/components/AddCompanyModal"),
);
const GroupModal = React.lazy(
  () => import("../../screen-components/qc1/printPage/components/GroupModal"),
);
const MainTable = React.lazy(
  () => import("../../screen-components/qc1/printPage/MainTable"),
);
const GroupUnGroupAccordion = React.lazy(
  () => import("../../screen-components/qc1/printPage/GroupUngroup"),
);

const useStyle = makeStyles(() => ({
  dropDowns: {
    fontSize: "0.8em",
  },
  clientForm: {
    width: 300,
  },
  menuPaper: {
    maxHeight: 200,
    width: 200,
    background: "var(--muted)",
  },
  componentHeight: {
    height: 25,
    display: "flex",
    alignItems: "center",
  },
}));

const Print = () => {
  // * selected date or client
  const {
    selectedClient: myClient,
    dates,
    autoFetchArticles,
    qcDefaults,
  } = useSettings();

  // * state variables for data retrieve
  const [selectedClient, setSelectedClient] = useState(
    myClient?.clientId || "",
  );
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [withCategory, setWithCategory] = useState("");
  const [category, setCategory] = useState("");
  const [fromDate, setFromDate] = useState(
    dates?.startDate
      ? formatMediaDate(dates?.startDate, "print")
      : formattedDate.split(" ")[0],
  );
  const [toDate, setToDate] = useState(
    dates?.endDate
      ? formatMediaDate(dates?.endDate, "print")
      : formattedNextDay.split(" ")[0],
  );
  const [uploadFromDate, setUploadFromDate] = useState("");
  const [uploadToDate, setUploadToDate] = useState("");
  const [publicationGroup, setPublicationGroup] = useState("");
  const [publication, setPublication] = useState([]);
  const [pubType, setPubType] = useState("DAILY");
  const [selectedCity, setSelectedCity] = useState([]);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [qc1Done, setQc1Done] = useState(qcDefaults?.qc1Print || "0");
  const [qc1By, setQc1By] = useState([]);
  const [photo, setPhoto] = useState("");
  const [graph, setGraph] = useState("");
  const [stitched, setStitched] = useState("");
  const [tv, setTv] = useState("");
  const [isContinued, setIsContinued] = useState("");
  const [withChildren, setWithChildren] = useState("N");
  const [articleId, setArticleId] = useState("");
  const [systemArticleId, setSystemArticleId] = useState("");
  const [pageNumber, setPageNumber] = useState("");
  const [isNoCompany, setIsNoCompany] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [bodySearch, setBodySearch] = useState(false);
  const [textInclude, setTextInclude] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedPubCategory, setSelectedPubCategory] = useState([]);
  const [isAdvertisement, setIsAdvertisement] = useState("N");
  const [isWrongCropped, setIsWrongCropped] = useState("No");
  const [qc3Status, setQc3Status] = useState(false);

  //* Table data
  const [gridData, setGridData] = useState([]);
  const [summaryWise, setSummaryWise] = useState({
    data: [],
    loading: false,
  });
  const [selectedItems, setSelectedItems] = useState([]);
  const [gridDataLoading, setGridDataLoading] = useState(false);

  //* inline editing
  const apiRef = useGridApiRef();

  // * permissions
  const {
    savePartialPermission,
    savePermission,
    deletePermission,
    summaryEditPermission,
    tagPermission,
    bmwTopNewsPermission,
    imageReplacePermission,
    cityArticlesPermission,
  } = useQc1ButtonPermissions();

  const [hasUnsavedRows, setHasUnsavedRows] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const unsavedChangesRef = useRef({
    unsavedRows: {},
    rowsBeforeChange: {},
  });

  const processRowUpdate = useCallback((newRow, oldRow) => {
    const rowId = newRow.main_id;
    unsavedChangesRef.current.unsavedRows[rowId] = newRow;
    if (!unsavedChangesRef.current.rowsBeforeChange[rowId]) {
      unsavedChangesRef.current.rowsBeforeChange[rowId] = oldRow;
    }
    setHasUnsavedRows(true);
    return newRow;
  }, []);

  // * mui classes
  const classes = useStyle();

  //  * edit dialog
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [articleNumber, setArticleNumber] = useState(0);

  const handleRowClick = (row, rowNumber) => {
    setOpen((prev) => !prev);
    setSelectedRow(row);
    setArticleNumber(rowNumber);
  };

  // * fetching user list
  const { categoryData: categories, fetchCategoryData } = useStore();

  useEffect(() => {
    fetchCategoryData();
  }, [fetchCategoryData]);

  const { fetchListArticleByQC1Print } = useFetchListArticleByQC1Print(
    setGridData,
    setGridDataLoading,
    unsavedChangesRef,
    selectedClient,
    fromDate,
    toDate,
    withCategory,
    articleId,
    systemArticleId,
    uploadFromDate,
    uploadToDate,
    category,
    graph,
    pageNumber,
    photo,
    pubType,
    publication,
    publicationGroup,
    qc1By,
    qc1Done,
    selectedCity,
    selectedCompanies,
    selectedLanguages,
    stitched,
    tv,
    isContinued,
    isNoCompany,
    searchKeyword,
    bodySearch,
    textInclude,
    setSummaryWise,
    withChildren,
    selectedTags,
    selectedPubCategory,
    isAdvertisement,
    isWrongCropped,
    qc3Status,
  );

  const hasInitializedRef = useRef(false);

  // * setting up global client
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // * Auto-fetch on page load
  // Keep selectedClient in sync with global `myClient` (which may load async)
  useEffect(() => {
    if (myClient?.clientId) setSelectedClient(myClient.clientId);
  }, [myClient?.clientId]);

  useEffect(() => {
    if (autoFetchArticles !== "on") return;
    fetchListArticleByQC1Print();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetchArticles]);

  // * group & un-group articles
  const [selectionModal, setSelectionModal] = useState([]);
  const handleSelectionChange = (ids) => {
    const selectedItem = ids.map((index) => gridData[index]);
    setSelectedItems(selectedItem);
    setSelectionModal(ids);
  };
  // * group selected articles
  const [groupLoading, setGroupLoading] = useState(false);
  const [selectionModalForGroup, setSelectionModalForGroup] = useState([]);

  const handleClickGroupItems = async () => {
    if (selectedItems.length === 1) {
      toast.error("Select more than one article.");
      return;
    }

    const uniqueHeadlines = new Set(
      selectedItems.map((item) => item?.articleData?.headlines.trim()),
    );

    if (uniqueHeadlines.size > 1) {
      toast.error("All selected articles must have the same headline.");
      return;
    }

    const bulkChildrenIds = selectedItems.map((item) => item.articleId);

    try {
      setGroupLoading(true);
      const request_data = {
        articleIds: bulkChildrenIds,
      };
      const response = await axiosInstance.post(
        `/groupSimilarArticles`,
        request_data,
      );
      if (response.data.processStatus.statusCode === 1) {
        const message = response.data.processStatus.message;
        toast.success(message);
        fetchListArticleByQC1Print();
        setSelectionModal([]);
        setSelectedItems([]);
      } else {
        const message = response.data.processStatus.message;
        toast.error(message);
      }
    } catch (error) {
      toast.error("Error while grouping.");
    } finally {
      setGroupLoading(false);
    }
  };

  // * un-group selected items
  const [unGroupLoading, setUnGroupLoading] = useState(false);
  const handleClickUnGroupItems = async () => {
    if (selectedItems.length !== 1)
      return toast.error("Please select only one item.");
    const parentId = selectedItems[0].articleId;
    const similarArticles = await fetchSimilarArticles(parentId);
    if (!similarArticles.length)
      return toast.error("No similar articles found.");

    try {
      setUnGroupLoading(true);
      const request_data = {
        parentId: parentId,
      };
      const response = await axiosInstance.delete(`/ungroupSimilarArticles/`, {
        params: request_data,
      });
      if (response.data.processStatus.statusCode === 1) {
        setSelectionModal([]);
        setSelectedItems([]);
        fetchListArticleByQC1Print();

        toast.success("Articles ungrouped successfully.");
      }
    } catch (error) {
      console.log(error.message);
    } finally {
      setUnGroupLoading(false);
    }
  };

  // * save header
  const handleSaveManualEditedCells = async (qcType) => {
    await handleSaveManualEdit(
      unsavedChangesRef,
      setSaveLoading,
      setHasUnsavedRows,
      gridData,
      fetchListArticleByQC1Print,
      setGridData,
      qcType,
    );
  };
  // * highlight edit rows
  const getRowClassName = (params) => {
    return unsavedChangesRef.current.unsavedRows[params.row.main_id]
      ? "highlight-row"
      : params.row.qc3Status === true
        ? "qc3-true"
        : "";
  };

  // * add companies
  const [openAddCompanies, setOpenAddCompanies] = useState(false);

  // * stitch and unStitch modal
  const [stitchModalOpen, setStitchModalOpen] = useState(false);
  const [unStitchModalOpen, setUnStitchModalOpen] = useState(false);

  const isShowSecondAccordion =
    selectedItems.length > 0 ||
    Object.keys(unsavedChangesRef.current.unsavedRows).length > 0;

  // * data for edit dialog
  const [sortedFilteredRows, setSortedFilteredRows] = useState(gridData);
  let isSummaryWiseDisabled =
    !selectedClient && !myClient?.clientId && !selectedCompanies.length;

  const permissions = {
    savePermission,
    deletePermission,
    savePartialPermission,
    summaryEditPermission,
    isSummaryWiseDisabled,
    tagPermission,
    bmwTopNewsPermission,
    imageReplacePermission,
    cityArticlesPermission,
  };

  return (
    <Box sx={{ px: 1.5 }}>
      <FilterDialog buttonPosition={{ top: 100, right: 16 }}>
        <CompanyCaution />
        <SearchFilters
          classes={classes}
          clientState={{
            selectedClient,
            setSelectedClient,
            selectedCompanies,
            setSelectedCompanies,
            isNoCompany,
            setIsNoCompany,
          }}
          categoryAndPublicationState={{
            withCategory,
            setWithCategory,
            category,
            setCategory,
            publicationGroup,
            setPublicationGroup,
            publication,
            setPublication,
            pubType,
            setPubType,
            selectedPubCategory,
            setSelectedPubCategory,
            categories,
          }}
          dateState={{
            fromDate,
            setFromDate,
            toDate,
            setToDate,
            uploadFromDate,
            setUploadFromDate,
            uploadToDate,
            setUploadToDate,
          }}
          qcState={{
            qc1Done,
            setQc1Done,
            qc1Array,
            qc1By,
            setQc1By,
            qc3Status,
            setQc3Status,
          }}
          cityAndLanguageState={{
            selectedCity,
            setSelectedCity,
            selectedLanguages,
            setSelectedLanguages,
          }}
          mediaState={{
            photo,
            setPhoto,
            graph,
            setGraph,
            stitched,
            setStitched,
            tv,
            setTv,
            isContinued,
            setIsContinued,
            withChildren,
            setWithChildren,
            isAdvertisement,
            setIsAdvertisement,
            isWrongCropped,
            setIsWrongCropped,
          }}
          articleState={{
            articleId,
            setArticleId,
            systemArticleId,
            setSystemArticleId,
          }}
          paginationAndSearchState={{
            pageNumber,
            setPageNumber,
            searchKeyword,
            setSearchKeyword,
            bodySearch,
            setBodySearch,
            textInclude,
            setTextInclude,
          }}
          tagState={{
            selectedTags,
            setSelectedTags,
          }}
          gridDataState={{
            gridDataLoading,
            fetchListArticleByQC1Print,
            setGridData,
          }}
        />
      </FilterDialog>
      <GroupUnGroupAccordion
        isShowSecondAccordion={isShowSecondAccordion}
        groupLoading={groupLoading}
        unGroupLoading={unGroupLoading}
        handleClickUnGroupItems={handleClickUnGroupItems}
        setOpenAddCompanies={setOpenAddCompanies}
        saveLoading={saveLoading}
        handleSaveManualEditedCells={handleSaveManualEditedCells}
        setStitchModalOpen={setStitchModalOpen}
        setUnStitchModalOpen={setUnStitchModalOpen}
        handleClickGroupItems={handleClickGroupItems}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        setSelectionModal={setSelectionModal}
      />

      {(groupLoading || unGroupLoading) && <LinearIndeterminate />}

      {/* Main table */}
      <MainTable
        gridData={gridData}
        apiRef={apiRef}
        selectionModal={selectionModal}
        setSelectionModal={setSelectionModal}
        handleSelectionChange={handleSelectionChange}
        handleRowClick={handleRowClick}
        processRowUpdate={processRowUpdate}
        gridDataLoading={gridDataLoading}
        getRowClassName={getRowClassName}
        setSortedFilteredRows={setSortedFilteredRows}
        handleSave={handleSaveManualEditedCells}
        permissions={permissions}
        fetchMainData={fetchListArticleByQC1Print}
        summaryWise={summaryWise}
        selectedClient={selectedClient}
      />

      <EditDialog
        open={open}
        setOpen={setOpen}
        row={selectedRow}
        rowNumber={articleNumber}
        selectedItems={selectedItems}
        isMultiple={false}
        setSelectedItems={setSelectedItems}
        setSelectionModal={setSelectionModal}
        clientId={selectedClient}
      />
      <GroupModal
        openGroupModal={stitchModalOpen}
        setOpenGroupModal={setStitchModalOpen}
        selectedItems={selectedItems}
        screen="print"
        selectionModelForGroup={selectionModalForGroup}
        setSelectionModelForGroup={setSelectionModalForGroup}
        stitchOrUnStitch="stitch"
      />
      <GroupModal
        openGroupModal={unStitchModalOpen}
        setOpenGroupModal={setUnStitchModalOpen}
        selectedItems={selectedItems}
        screen="print"
        selectionModelForGroup={selectionModalForGroup}
        setSelectionModelForGroup={setSelectionModalForGroup}
        stitchOrUnStitch="unStitch"
      />

      {/* Combine for print & online */}
      <AddCompaniesModal
        open={openAddCompanies}
        setOpen={setOpenAddCompanies}
        selectedRows={selectedItems}
        screen="print"
        setSelectionModal={setSelectionModal}
        clientId={selectedClient}
      />
    </Box>
  );
};

export default Print;
