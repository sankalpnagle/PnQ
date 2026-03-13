// React and core libraries
import { Fragment, useCallback, useContext, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { debounce } from "lodash";
import { format } from "date-fns";

// MUI components
import { Box, Chip, IconButton, Tooltip, Typography } from "@mui/material";

// MUI icons
import {
  EditAttributesOutlined,
  Attachment as AttachmentIcon,
  EditNote as EditNoteIcon,
  PictureAsPdf as PictureAsPdfIcon,
  Autorenew as AutorenewIcon,
  SyncOutlined,
  Tag as TagIcon,
  Fullscreen as FullscreenIcon,
  SaveAs as SaveAsIcon,
  Save as SaveIcon,
  SendRounded as SendRoundedIcon,
  ContentCopy as ContentCopyIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import ImageIcon from "@mui/icons-material/Image";

// React Icons
import { IoDocumentAttachOutline } from "react-icons/io5";

// Context
import { ResearchContext } from "../../../context/ContextProvider";

// Hooks
import useUserSettings from "../../../hooks/useUserSettings";
import { useApiMutation } from "../../../hooks/useApiMutation";

// Utils and helpers
import { enterFullscreen } from "../../../utils/handleFullscreen";
import { handleOpenArticle } from "./helpers/handleOpenArticle";
import { saveTableSettings } from "../../../constants/saveTableSetting";
import {
  applyFilteringToRows,
  applySortingToRows,
} from "../utils/dataGridUtils";

// API
import { refreshArticleBatch } from "../../../api/elasticSync/elasticSync";

// Core components
import EditTextarea from "../../../@core/EditTextarea";
import NameChip from "../../../@core/NameChip";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import { snack } from "../../../@core/providers/SnackProvider";

// Local components
import SimilarArticles from "./components/SimilarArticles";
import StitchedArticles from "./components/StitchedArticles";
import ShinyThumbnail from "./components/ThumbnailShine";
import SummaryEdition from "../components/SummaryEdition";
import TagManagementDialog from "../components/TagManagementDialog";
import TopNewsDialog from "../components/TopNewsDialog";
import ImageReplace from "./components/ImageReplace";
import QC1TableCustomizationModal from "../../../components/table/QC1TableCustomizationModal";
import CityStatsModal from "./components/CityStats/CityStatsModal";
import useCityStats from "./components/CityStats/useCityStats";
import { LocationCity as LocationCityIcon } from "@mui/icons-material";

const iconCellStyle = {
  display: "flex",
  alignItems: "center",
  height: "100%",
  flexDirection: "Column",
};

const MainTable = ({
  gridData,
  apiRef,
  selectionModal,
  setSelectionModal,
  handleSelectionChange,
  handleRowClick,
  processRowUpdate,
  gridDataLoading,
  getRowClassName,
  setSortedFilteredRows,
  handleSave,
  permissions,
  fetchMainData = () => {},
  summaryWise,
  selectedClient,
}) => {
  // * user settings
  const userColumnSettings = useUserSettings("print", "Main");
  const { isFullscreen } = useContext(ResearchContext);
  const {
    savePermission,
    deletePermission,
    savePartialPermission,
    summaryEditPermission,
    isSummaryWiseDisabled,
    tagPermission,
    bmwTopNewsPermission,
    imageReplacePermission,
    cityArticlesPermission,
  } = permissions;

  const [openSimilar, setOpenSimilar] = useState(false);
  const [openStitch, setOpenStitch] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  // edit summary for multi companies
  const [editSummaryDetails, setEditSummaryDetails] = useState(false);
  // tag management dialog
  const [openTagDialog, setOpenTagDialog] = useState(false);
  const [topNewsDialog, setTopNewsDialog] = useState({
    open: false,
    record: null,
  });
  const [openImageReplace, setOpenImageReplace] = useState(false);
  const [openCustomization, setOpenCustomization] = useState(false);
  const [openCityStats, setOpenCityStats] = useState(false);
  const cityStats = useCityStats(gridData);

  // Mutation for refreshing article batch
  const refreshArticleBatchMutation = useApiMutation(refreshArticleBatch, {
    onSuccess: (data) => {
      snack.success(data?.message || "Articles refreshed successfully");
      setSelectionModal([]);
    },
    onError: (error) => {
      console.error("Error refreshing article batch:", error);
      snack.error(
        error?.response?.data?.message || "Failed to refresh articles",
      );
    },
  });

  const handleRefreshArticleBatch = useCallback(() => {
    if (!selectionModal.length) {
      snack.error("Please select at least one item to refresh");
      return;
    }

    if (selectionModal.length > 500) {
      snack.error("You can refresh a maximum of 500 articles at a time.");
      return;
    }

    const articleIds = selectionModal.map((index) => gridData[index].articleId);
    refreshArticleBatchMutation.mutate({ article_ids: articleIds });
  }, [selectionModal, gridData, refreshArticleBatchMutation]);

  const handleOpenTopNewsDialog = useCallback(() => {
    if (!selectionModal.length) {
      snack.error("Please select an article to share.");
      return;
    }
    if (selectionModal.length > 1) {
      snack.error("Please select only one article for BMW Top News.");
      return;
    }
    const selectedIndex = selectionModal[0];
    const record = gridData[selectedIndex];
    if (!record) {
      snack.error("Unable to fetch the selected article details.");
      return;
    }
    setTopNewsDialog({
      open: true,
      record,
    });
  }, [selectionModal, gridData]);

  const multilineColumn = {
    type: "string",
    renderEditCell: (params) => <EditTextarea {...params} />,
  };

  const extraActions = useMemo(
    () => [
      {
        label: "Bulk Summary Edit",
        tooltip: "Bulk Summary Edit",
        icon: <EditNoteIcon fontSize="small" />,
        onClick: () => setEditSummaryDetails(true),
        condition: summaryEditPermission,
        disabled: isSummaryWiseDisabled,
      },
      {
        label: "Save Partial",
        tooltip: "Save partial data",
        icon: <SaveAsIcon fontSize="small" />,
        onClick: () => handleSave("QCP"),
        condition: savePartialPermission,
      },
      {
        label: "Save",
        tooltip: "Save all data",
        icon: <SaveIcon fontSize="small" />,
        onClick: () => handleSave("QC1"),
        condition: savePermission,
      },
      {
        label: "Fullscreen",
        tooltip: "Toggle fullscreen",
        icon: <FullscreenIcon fontSize="small" />,
        onClick: () => enterFullscreen(isFullscreen),
        isMoreMenu: true,
        condition: true,
      },
      {
        label: "Refresh",
        tooltip: "Reload",
        icon: <AutorenewIcon fontSize="small" />,
        onClick: () => fetchMainData(null, null, false),
        disabled: gridDataLoading,
      },
      {
        label: "Sync",
        tooltip: refreshArticleBatchMutation.isPending
          ? "Refreshing…"
          : "Refresh Article Batch",
        icon: <SyncOutlined fontSize="small" />,
        onClick: handleRefreshArticleBatch,
        disabled:
          refreshArticleBatchMutation.isPending || !selectionModal.length,
      },
      {
        label: "BMW Top News",
        tooltip: "Share selected article with BMW Top News",
        icon: <SendRoundedIcon fontSize="small" />,
        onClick: handleOpenTopNewsDialog,
        condition: bmwTopNewsPermission,
        disabled: gridDataLoading || selectionModal.length !== 1,
      },
      {
        label: "Tag",
        tooltip: "Tag Articles",
        icon: <TagIcon fontSize="small" />,
        onClick: () => {
          if (!selectedClient) {
            snack.error("Please select a client first");
            return;
          }
          if (!selectionModal.length) {
            snack.error("Please select at least one article");
            return;
          }
          setOpenTagDialog(true);
        },
        condition: tagPermission,
        disabled: !selectedClient || !selectionModal.length,
      },
      {
        label: "City Articles",
        tooltip: "Show City Article Counts",
        icon: <LocationCityIcon fontSize="small" />,
        onClick: () => setOpenCityStats(true),
        isMoreMenu: true,
        condition: cityArticlesPermission,
      },
      {
        label: "Customize Table",
        tooltip: "Customize Columns",
        icon: <SettingsIcon fontSize="small" />,
        onClick: () => setOpenCustomization(true),
        isMoreMenu: true,
        condition: true,
      },
      {
        label: "Image Replace",
        tooltip: "Image Replace",
        icon: <ImageIcon fontSize="small" />,
        onClick: () => {
          if (!selectionModal.length) {
            snack.error("Please select at least one article");
            return;
          }
          setOpenImageReplace(true);
        },
        isMoreMenu: true,
        disabled: !selectionModal.length,
        condition: imageReplacePermission,
      },
    ],
    [
      summaryEditPermission,
      savePartialPermission,
      savePermission,
      isSummaryWiseDisabled,
      tagPermission,
      bmwTopNewsPermission,
      selectedClient,
      selectionModal,
      fetchMainData,
      gridDataLoading,
      refreshArticleBatchMutation,
      isFullscreen,
      handleRefreshArticleBatch,
      handleOpenTopNewsDialog,
      handleSave,
      imageReplacePermission,
      cityArticlesPermission,
    ],
  );

  const dynamicColumnDefs = {
    Action: {
      field: "Action",
      headerName: "Action",
      width: userColumnSettings?.Action || 87,
      renderCell: (params) => (
        <div style={iconCellStyle}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "left",
            }}
          >
            <Tooltip title="view article">
              <IconButton
                color="primary"
                onClick={() => {
                  handleOpenArticle(params.row.link);
                }}
              >
                <PictureAsPdfIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Edit article">
              <IconButton
                onClick={() => handleRowClick(params.row, params.id)}
                color="primary"
              >
                <EditAttributesOutlined />
              </IconButton>
            </Tooltip>
          </Box>
          <Box>
            {params.row.similar_articles === "Yes" && (
              <Tooltip title="View similar articles">
                <IconButton
                  onClick={() => {
                    setOpenSimilar(true);
                    setSelectedArticle(params.row);
                  }}
                  aria-describedby={params.id}
                  color="primary"
                >
                  <AttachmentIcon />
                </IconButton>
              </Tooltip>
            )}
            {params.row.stitch_articles === "Yes" && (
              <Tooltip title="View Stitched articles">
                <IconButton
                  onClick={() => {
                    setOpenStitch(true);
                    setSelectedArticle(params.row);
                  }}
                  aria-describedby={params.id}
                >
                  <IoDocumentAttachOutline />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </div>
      ),
    },
    thumbnail: {
      field: "thumbnail",
      headerName: "Thumbnail",
      width: 120,
      height: 100,
      renderCell: (params) => <ShinyThumbnail src={params.row.thumbnail} />,
    },
    link: {
      field: "link",
      headerName: "URL",
      width: 80,
      renderCell: (params) => {
        const fullLink = `${window.location.origin}/articleView/download-file/${params.row.link}`;
        const handleCopy = (e) => {
          e.stopPropagation();
          navigator.clipboard.writeText(fullLink);
          toast.success("Link copied!");
        };
        return (
          <Tooltip title="Copy URL">
            <IconButton
              onClick={handleCopy}
              size="small"
              color="primary"
              sx={{
                "&:hover": {
                  backgroundColor: "primary.light",
                  color: "white",
                },
              }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        );
      },
    },
    headline: {
      field: "headline",
      headerName: "Headline",
      width: userColumnSettings?.headline || 300,
      editable: true,
      ...multilineColumn,
      renderCell: (params) => (
        <Box
          sx={{
            fontWeight: 700,
            fontSize: "0.875rem",
            color: "text.primary",
            lineHeight: 1.4,
            textAlign: "left",
            "&:hover": {
              color: "primary.main",
            },
          }}
        >
          {params.value}
        </Box>
      ),
    },
    head_summary: {
      field: "head_summary",
      headerName: "Summary",
      width: userColumnSettings?.head_summary || 450,
      editable: true,
      ...multilineColumn,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          <div
            style={{
              whiteSpace: "pre-wrap",
              wordWrap: "break-word",
              maxHeight: "4.9em",
              overflow: "hidden",
              lineHeight: "1.2",
            }}
          >
            {params.value}
          </div>
        </Tooltip>
      ),
    },
    journalist: {
      field: "journalist",
      headerName: "Journalist",
      width: userColumnSettings?.journalist || 150,
      editable: true,
      ...multilineColumn,
      renderCell: (params) => (
        <Box
          sx={{
            fontWeight: 600,
            fontSize: "0.875rem",
            color: "text.secondary",
            backgroundColor: "grey.100",
            padding: "6px 10px",
            borderRadius: "8px",
            display: "inline-block",
            border: "1px solid",
            borderColor: "grey.300",
            "&:hover": {
              backgroundColor: "grey.200",
              borderColor: "primary.main",
              color: "primary.main",
            },
            transition: "all 0.2s ease",
          }}
        >
          {params.value}
        </Box>
      ),
    },
    article_id: {
      field: "article_id",
      headerName: "Article ID",
      width: userColumnSettings?.article_id || 160,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            backgroundColor: "secondary.light",
            color: "secondary.contrastText",
            fontWeight: 600,
            fontSize: "0.8rem",
            "&:hover": {
              backgroundColor: "secondary.main",
              transform: "scale(1.05)",
            },
            transition: "all 0.2s ease",
          }}
        />
      ),
    },
    article_date: {
      field: "article_date",
      headerName: "Article Date",
      width: userColumnSettings?.article_date || 150,
    },
    publication_name: {
      field: "publication_name",
      headerName: "Publication Name",
      width: userColumnSettings?.publication_name || 200,
    },
    page_number: {
      field: "page_number",
      headerName: "Page",
      width: userColumnSettings?.page_number || 80,
    },
    pdfSize: {
      field: "pdfSize",
      headerName: "PDF Size",
      width: userColumnSettings?.pdfSize || 100,
    },
    main_id: {
      field: "main_id",
      headerName: "System Id",
      width: userColumnSettings?.main_id || 150,
    },
    uploadTime: { field: "uploadTime", headerName: "Upload Time", width: 150 },
    qcDone: {
      field: "qcDone",
      headerName: "QC Done",
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Yes" : "No"}
          size="small"
          color={params.value ? "success" : "error"}
        />
      ),
    },
    qc1on: { field: "qc1on", headerName: "QC1 On", width: 150 },
    qc1by: {
      field: "qc1by",
      headerName: "QC1 By",
      width: 150,
      renderCell: (params) => <NameChip name={params.value} />,
    },
    text: {
      field: "text",
      headerName: "Text",
      width: userColumnSettings?.text || 400,
      editable: true,
      ...multilineColumn,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          {" "}
          <div
            style={{
              whiteSpace: "pre-wrap",
              wordWrap: "break-word",
              maxHeight: "4.5em",
              overflow: "hidden",
              lineHeight: "1.2",
            }}
          >
            {params.value}
          </div>
        </Tooltip>
      ),
    },
    qcpartial_on: {
      field: "qcpartial_on",
      headerName: "QC Partial On",
      width: 150,
    },
    qcpartial_by: {
      field: "qcpartial_by",
      headerName: "QC Partial By",
      width: 150,
      renderCell: (params) => <NameChip name={params.value} />,
    },
    tagTime: {
      field: "tagTime",
      headerName: "Tag Time",
      width: userColumnSettings?.tagTime || 150,
      renderCell: (params) => <a href="#">{params.value}</a>,
    },
  };

  const columns = useMemo(() => {
    const savedStr = localStorage.getItem("qc1PrintTableColumns");
    let cols = [];

    if (savedStr) {
      try {
        const saved = JSON.parse(savedStr);
        cols = saved
          .filter((c) => !c.hidden && dynamicColumnDefs[c.dataKey])
          .map((c) => ({
            ...dynamicColumnDefs[c.dataKey],
            width: c.width || dynamicColumnDefs[c.dataKey].width,
            headerName: c.label || dynamicColumnDefs[c.dataKey].headerName,
          }));
      } catch (e) {
        console.error("Error parsing qc1PrintTableColumns", e);
      }
    }

    if (cols.length === 0) {
      const defaultKeys = [
        "Action",
        "thumbnail",
        "link",
        "headline",
        "head_summary",
        "journalist",
        "article_id",
        "article_date",
        "publication_name",
        "page_number",
        "pdfSize",
        "main_id",
        "uploadTime",
        "qcDone",
        "qc1on",
        "qc1by",
        "text",
        "qcpartial_on",
        "qcpartial_by",
        "tagTime",
      ];
      cols = defaultKeys.map((k) => dynamicColumnDefs[k]);
    }

    return cols;
  }, [userColumnSettings, dynamicColumnDefs]);

  const rows = useMemo(
    () =>
      gridData?.map((item, index) => ({
        id: index,
        headline: item?.articleData?.headlines,
        head_summary: item?.articleData?.summary,
        article_id: item?.uploadInfo?.uploadId,
        article_date:
          item?.articleInfo?.articleDate &&
          format(item?.articleInfo?.articleDate, "yyyy-MM-dd hh:mm"),
        publication_name: item?.publicationInfo?.name,
        page_number: item?.articleData?.pageNumber,
        pdfSize: item.articleData.space,
        journalist: item?.articleInfo?.journalist,
        uploadTime:
          item?.uploadInfo?.uploadDate &&
          format(item?.uploadInfo?.uploadDate, "yyyy-MM-dd hh:mm"),
        defaultLink: item?.defaultLink,
        main_id: item.articleId,
        imageId: item?.uploadInfo?.imageId,
        similar_articles: item?.articleSimilar?.isParentArticle && "Yes",
        link: item.link,
        text: item.articleData.text,
        thumbnail: item.imageUrl,
        qcDone: item.qc?.qc1Status || false,
        qc3Status: item.qc?.qc3Status,
        qc1on:
          (item.qc?.qc1.on && format(item.qc?.qc1.on, "yyyy-MM-dd hh:mm")) ||
          "",
        qc1by: item.qc.qc1.name || "",
        qcpartial_on:
          (item.qc?.qcp?.qcpOn &&
            format(item.qc?.qcp?.qcpOn, "yyyy-MM-dd hh:mm")) ||
          "",
        qcpartial_by: item.qc?.qcp?.qcpBy || "",
        stitch_articles: item?.articleStitch?.isMainArticle && "Yes",
      })),
    [gridData],
  );

  const handleSortModelChange = (sortModel) => {
    const sortedRows = applySortingToRows(rows, sortModel);

    setSortedFilteredRows(sortedRows);
  };
  const debouncedHandleFilterModelChange = debounce((filterModel) => {
    const filteredRows = applyFilteringToRows(rows, filterModel);
    setSortedFilteredRows(filteredRows);
  }, 1000);
  const handleFilterModelChange = (filterModel) => {
    debouncedHandleFilterModelChange(filterModel);
  };

  // * resize column
  const handleColumnResize = (params) => {
    let field = params.colDef.field;
    let width = params.width;
    saveTableSettings("print", "Main", field, width);
  };

  return (
    <Fragment>
      <Box
        sx={{ height: isFullscreen ? "100vh" : "95vh", width: "100%", mt: 0.5 }}
      >
        <BaseDataGrid
          rows={rows}
          columns={columns}
          getRowHeight={() => "auto"}
          checkboxSelection
          apiRef={apiRef}
          onColumnResize={handleColumnResize}
          onSortModelChange={handleSortModelChange}
          onFilterModelChange={handleFilterModelChange}
          ignoreValueFormatterDuringExport
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={(ids) => {
            setSelectionModal(ids);
            handleSelectionChange(ids);
          }}
          processRowUpdate={processRowUpdate}
          loading={gridDataLoading}
          slots={{
            toolbar: BaseToolbar,
          }}
          slotProps={{
            toolbar: {
              extraActions,
            },
          }}
          getRowClassName={getRowClassName}
          editMode="row"
        />
      </Box>
      <SimilarArticles
        deletePermission={deletePermission}
        handleClose={() => setOpenSimilar(false)}
        open={openSimilar}
        setSelectionModal={setSelectionModal}
        params={selectedArticle}
        setParams={setSelectedArticle}
      />
      <StitchedArticles
        open={openStitch}
        setOpen={setOpenStitch}
        params={selectedArticle}
        setParams={setSelectedArticle}
      />
      <SummaryEdition
        editSummaryDetails={editSummaryDetails}
        setEditSummaryDetails={setEditSummaryDetails}
        mediaType="print"
        fetchMainTableData={fetchMainData}
        summaryWiseData={summaryWise}
      />
      <TagManagementDialog
        open={openTagDialog}
        onClose={() => setOpenTagDialog(false)}
        clientId={selectedClient}
        articleType="print"
        selectedArticles={selectionModal.map((index) => gridData[index])}
        onSuccess={() => {
          setOpenTagDialog(false);
          fetchMainData();
        }}
      />
      <TopNewsDialog
        open={topNewsDialog.open}
        onClose={() =>
          setTopNewsDialog({
            open: false,
            record: null,
          })
        }
        mediaType="print"
        record={topNewsDialog.record}
        clientId={selectedClient}
        idKey="articleId"
      />
      <ImageReplace
        open={openImageReplace}
        onClose={() => setOpenImageReplace(false)}
        rawData={selectionModal.map((index) => ({
          articleId: gridData[index]?.articleId,
          imageId: gridData[index]?.uploadInfo?.imageId,
          thumbnail: gridData[index]?.imageUrl,
          headline: gridData[index]?.articleData?.headlines,
        }))}
        onSuccess={() => {
          setOpenImageReplace(false);
          fetchMainData();
        }}
      />
      <QC1TableCustomizationModal
        open={openCustomization}
        handleClose={() => setOpenCustomization(false)}
      />
      <CityStatsModal
        open={openCityStats}
        onClose={() => setOpenCityStats(false)}
        cityStats={cityStats}
      />
    </Fragment>
  );
};

MainTable.propTypes = {
  gridData: PropTypes.array.isRequired,
  apiRef: PropTypes.object.isRequired,
  selectionModal: PropTypes.array.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  handleSelectionChange: PropTypes.func.isRequired,
  handleRowClick: PropTypes.func.isRequired,
  processRowUpdate: PropTypes.func.isRequired,
  gridDataLoading: PropTypes.bool.isRequired,
  getRowClassName: PropTypes.func.isRequired,
  setSortedFilteredRows: PropTypes.func.isRequired,
  handleSave: PropTypes.func,
  fetchMainData: PropTypes.func,
  permissions: PropTypes.object,
  summaryWise: PropTypes.object,
  selectedClient: PropTypes.string,
};
export default MainTable;
