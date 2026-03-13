// React and core libraries
import { useCallback, useContext, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { format } from "date-fns";
import { useGridApiRef } from "@mui/x-data-grid";

// MUI components
import {
  Box,
  Chip,
  IconButton,
  Link,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";

// MUI icons
import {
  EditAttributesOutlined,
  Attachment as AttachmentIcon,
  Visibility as VisibilityIcon,
  ContentCopy as ContentCopyIcon,
  OpenInNew as OpenInNewIcon,
  EditNote as EditNoteIcon,
  Fullscreen as FullscreenIcon,
  Autorenew as AutorenewIcon,
  Save as SaveIcon,
  SaveAs as SaveAsIcon,
  SyncOutlined,
  Tag as TagIcon,
  SendRounded as SendRoundedIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";

// Context
import { ResearchContext } from "../../../context/ContextProvider";

// Hooks
import useUserSettings from "../../../hooks/useUserSettings";
import { useApiMutation } from "../../../hooks/useApiMutation";
import useQc1ButtonPermissions from "../hook/useQc1ButtonPermissions";

// Utils and helpers
import { enterFullscreen } from "../../../utils/handleFullscreen";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import { saveTableSettings } from "../../../constants/saveTableSetting";
import {
  applyFilteringToRows,
  applySortingToRows,
} from "../utils/dataGridUtils";

// API
import { refreshSocialBatch } from "../../../api/elasticSync/elasticSync";

// Core components
import EditTextarea from "../../../@core/EditTextarea";
import NameChip from "../../../@core/NameChip";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import { snack } from "../../../@core/providers/SnackProvider";

// Local components
import ArticleView from "./edit-dialog/ArticleView";
import SimilarArticles from "./components/SimilarArticles";
import SummaryEdition from "../components/SummaryEdition";
import TagManagementDialog from "../components/TagManagementDialog";
import TopNewsDialog from "../components/TopNewsDialog";
import QC1TableCustomizationModal from "../../../components/table/QC1TableCustomizationModal";

const iconCellStyle = {
  display: "flex",
  justifyContent: "left",
  alignItems: "center",
  height: "100%",
};

const MainTable = ({
  tableData,
  tableDataLoading,
  selectionModal,
  setSelectionModal,
  handleSelectionChange,
  handleRowClick,
  getRowClassName,
  processRowUpdate,
  setSortedFilteredRows,
  handleSave,
  handleFetchMainData = () => {},
  summaryWise,
  isSummaryWiseDisabled,
  selectedClient,
}) => {
  const {
    savePartialPermission,
    savePermission,
    summaryEditPermission,
    deletePermission,
    tagPermission,
    bmwTopNewsPermission,
  } = useQc1ButtonPermissions("QC1-Online");

  // * user settings
  const userColumnSettings = useUserSettings("online", "Main");
  const { isFullscreen } = useContext(ResearchContext);
  const [editSummaryDetails, setEditSummaryDetails] = useState(false);
  // tag management dialog
  const [openTagDialog, setOpenTagDialog] = useState(false);
  const [topNewsDialog, setTopNewsDialog] = useState({
    open: false,
    record: null,
  });
  const [openCustomization, setOpenCustomization] = useState(false);

  // Mutation for refreshing social batch
  const refreshSocialBatchMutation = useApiMutation(refreshSocialBatch, {
    onSuccess: (data) => {
      snack.success(data?.message || "Social feeds refreshed successfully");
      setSelectionModal([]);
    },
    onError: (error) => {
      console.error("Error refreshing social batch:", error);
      snack.error(
        error?.response?.data?.message || "Failed to refresh social feeds",
      );
    },
  });

  const handleRefreshSocialBatch = () => {
    if (!selectionModal.length) {
      snack.error("Please select at least one item to refresh");
      return;
    }

    if (selectionModal.length > 500) {
      snack.error("You can refresh a maximum of 500 articles at a time.");
      return;
    }

    const socialFeedIds = selectionModal.map(
      (index) => tableData[index].socialFeedId,
    );
    refreshSocialBatchMutation.mutate({ social_feed_ids: socialFeedIds });
  };

  const handleOpenTopNewsDialog = () => {
    // Allow opening without selection for online (to paste link and scrape)
    if (!selectionModal.length) {
      setTopNewsDialog({
        open: true,
        record: null, // null record means user will paste link
      });
      return;
    }
    if (selectionModal.length > 1) {
      snack.error("Please select only one social feed for BMW Top News.");
      return;
    }
    const selectedIndex = selectionModal[0];
    const record = tableData[selectedIndex];
    if (!record) {
      snack.error("Unable to fetch the selected social feed details.");
      return;
    }
    setTopNewsDialog({
      open: true,
      record,
    });
  };

  const extraActions = [
    {
      label: "Bulk Summary Edit",
      tooltip: "Bulk Summary Edit",
      icon: <EditNoteIcon fontSize="small" />,
      onClick: () => setEditSummaryDetails(true),
      condition: summaryEditPermission,
      disabled: isSummaryWiseDisabled,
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
      onClick: handleFetchMainData,
      disabled: tableDataLoading,
    },
    {
      label: "Sync",
      tooltip: refreshSocialBatchMutation.isPending
        ? "Refreshing…"
        : "Refresh Social Batch",
      icon: <SyncOutlined fontSize="small" />,
      onClick: handleRefreshSocialBatch,
      disabled: refreshSocialBatchMutation.isPending || !selectionModal.length,
    },
    {
      label: "BMW Top News",
      tooltip:
        "Share selected social feed with BMW Top News or paste article link to fetch",
      icon: <SendRoundedIcon fontSize="small" />,
      onClick: handleOpenTopNewsDialog,
      condition: bmwTopNewsPermission,
      disabled: tableDataLoading || selectionModal.length > 1,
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
  ];

  // * similar articles popper
  const apiRef = useGridApiRef();

  // * article view
  const [clickedArticle, setClickedArticle] = useState(null);
  const [open, setOpen] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [params, setParams] = useState(null);

  const handleOpen = (row) => {
    setOpenView(true);
    setClickedArticle(row);
  };

  const multilineColumn = {
    type: "string",
    renderEditCell: (params) => <EditTextarea {...params} />,
  };

  const columnDefs = {
    action: {
      field: "action",
      headerName: "Action",
      width: userColumnSettings?.action || 125,
      renderCell: (params) => (
        <div style={iconCellStyle}>
          <IconButton
            onClick={() => handleRowClick(params.row, params.id)}
            color="primary"
          >
            <EditAttributesOutlined />
          </IconButton>
          <IconButton onClick={() => handleOpen(params.row)} color="primary">
            <VisibilityIcon />
          </IconButton>
          {params.row.similar_articles === "Yes" && (
            <Tooltip title="View similar articles" color="primary">
              <IconButton
                onClick={() => {
                  setOpen(true);
                  setParams(params.row);
                }}
                aria-describedby={params.id}
              >
                <AttachmentIcon />
              </IconButton>
            </Tooltip>
          )}
        </div>
      ),
    },
    headline: {
      field: "headline",
      headerName: "Headline",
      width: userColumnSettings?.headline || 250,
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
    summary: {
      field: "summary",
      headerName: "Summary",
      width: userColumnSettings?.summary || 500,
      editable: true,
      ...multilineColumn,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          <div
            style={{
              whiteSpace: "normal",
              wordWrap: "break-word",
              maxHeight: "4.5em",
              overflow: "hidden",
              lineHeight: "1.4",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 3,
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
      width: 150,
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
    publication: {
      field: "publication",
      headerName: "Publication",
      width: userColumnSettings?.publication || 150,
      renderCell: (params) => {
        const raw = params.value;
        const url = raw?.startsWith("http") ? raw : `https://${raw}`;

        return (
          <Tooltip title={raw}>
            <Link
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ textDecoration: "underline", color: "primary.main" }}
            >
              {raw}
            </Link>
          </Tooltip>
        );
      },
    },
    url: {
      field: "url",
      headerName: "URL",
      width: userColumnSettings?.url || 120,
      renderCell: (params) => {
        const handleCopy = (e) => {
          e.stopPropagation();
          e.preventDefault();
          navigator.clipboard.writeText(params.value);
          snack.success("URL copied!");
        };

        const handleOpenLink = (e) => {
          e.stopPropagation();
          e.preventDefault();
          window.open(params.value, "_blank");
        };

        return (
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Tooltip title="Copy URL">
              <IconButton
                onClick={handleCopy}
                size="small"
                color="primary"
                sx={{
                  "&:hover": {
                    backgroundColor: "primary.light",
                    color: "primary.contrastText",
                  },
                }}
              >
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Open URL in new tab">
              <IconButton
                onClick={handleOpenLink}
                size="small"
                color="primary"
                sx={{
                  "&:hover": {
                    backgroundColor: "primary.light",
                    color: "primary.contrastText",
                  },
                }}
              >
                <OpenInNewIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
    articleDate: {
      field: "articleDate",
      headerName: "Article Date",
      width: userColumnSettings?.articleDate || 150,
    },
    socialFeedId: {
      field: "socialFeedId",
      headerName: "SocialFeed ID",
      width: userColumnSettings?.socialFeedId || 150,
    },
    classification: {
      field: "classification",
      headerName: "Classification",
      width: userColumnSettings?.classification || 100,
    },
    qcDone: {
      field: "qcDone",
      headerName: "QC Done",
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          color={params.value === "Yes" ? "success" : "error"}
        />
      ),
    },
    qc1on: {
      field: "qc1on",
      headerName: "QC1 On",
      width: 150,
      renderCell: (params) => (
        <Typography sx={{ fontSize: "1em" }}>
          {params.value && format(params.value, "yyyy-MM-dd hh:mm:dd")}
        </Typography>
      ),
    },
    qc1by: {
      field: "qc1by",
      headerName: "QC1 By",
      width: 150,
      renderCell: (params) => <NameChip name={params.value} />,
    },
    text: {
      field: "text",
      headerName: "Text",
      width: userColumnSettings?.text || 500,
      editable: true,
      ...multilineColumn,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          {" "}
          <div
            style={{
              whiteSpace: "normal",
              wordWrap: "break-word",
              maxHeight: "4.5em",
              overflow: "hidden",
              lineHeight: "1.4",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 3,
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
      renderCell: (params) => (
        <Typography sx={{ fontSize: "1em" }}>
          <Typography sx={{ fontSize: "1em" }}>
            {params.value && format(params.value, "yyyy-MM-dd hh:mm:dd")}
          </Typography>
        </Typography>
      ),
    },
    qcpartial_by: {
      field: "qcpartial_by",
      headerName: "QC Partial By",
      width: 150,
      renderCell: (params) => <NameChip name={params.value} />,
    },
  };

  const columns = useMemo(() => {
    const savedStr = localStorage.getItem("qc1OnlineTableColumns");
    let cols = [];

    if (savedStr) {
      try {
        const saved = JSON.parse(savedStr);
        cols = saved
          .filter((c) => !c.hidden && columnDefs[c.dataKey])
          .map((c) => ({
            ...columnDefs[c.dataKey],
            width: c.width || columnDefs[c.dataKey].width,
            headerName: c.label || columnDefs[c.dataKey].headerName,
          }));
      } catch (e) {
        console.error("Error parsing qc1OnlineTableColumns", e);
      }
    }

    if (cols.length === 0) {
      const defaultKeys = [
        "action",
        "headline",
        "summary",
        "journalist",
        "publication",
        "url",
        "articleDate",
        "socialFeedId",
        "classification",
        "qcDone",
        "qc1on",
        "qc1by",
        "text",
        "qcpartial_on",
        "qcpartial_by",
      ];
      cols = defaultKeys.map((k) => columnDefs[k]);
    }

    return cols;
  }, [userColumnSettings, columnDefs]);

  const rows = useMemo(
    () =>
      tableData?.map((item, index) => ({
        id: index,
        action: "#",
        headline: item.feedData.headlineSnippet,
        summary: item.feedData.summarySnippet,
        journalist: item?.author?.name,
        publication: item?.publicationInfo?.name,
        publicationId: item.publicationInfo?.id,
        url: item.feedInfo.link,
        qcDone: item.qc.qc1Status ? "Yes" : "No",
        articleDate: formatMediaDate(item.feedData?.feedDateTime, "online"),
        socialFeedId: item.socialFeedId,
        similar_articles: item.socialFeedSimilar?.isParentArticle
          ? "Yes"
          : "No",
        language: item.feedData.language,
        qc1on: item.qc?.qc1?.on,
        qc1by: item.qc?.qc1?.name,
        qc3Status: item.qc?.qc3Status,
        qcpartial_on: item.qc?.qcp?.on,
        qcpartial_by: item.qc?.qcp?.name,
        text: item.feedData.text,
        classification: item.feedInfo?.classification,
      })),
    [tableData],
  );

  // Use memoized version of applySortingToRows for better performance
  const applySortingToRowsMemoized = useCallback(
    (rows, sortModel) => applySortingToRows(rows, sortModel),
    [],
  );

  const handleSearchModelChange = (searchModel) => {
    const searchQuery = searchModel.value?.toLowerCase();

    if (searchQuery) {
      const filteredRows = rows.filter((row) =>
        Object.values(row).some((field) =>
          field.toString().toLowerCase().includes(searchQuery),
        ),
      );
      setSortedFilteredRows(filteredRows);
    } else {
      setSortedFilteredRows(rows);
    }
  };

  const handleSortModelChange = (sortModel) => {
    const sortedRows = applySortingToRowsMemoized(rows, sortModel);
    setSortedFilteredRows(sortedRows);
  };

  const handleFilterModelChange = (filterModel) => {
    const filteredRows = applyFilteringToRows(rows, filterModel);

    setSortedFilteredRows(filteredRows);
  };

  // Table  columns settings
  const handleColumnResize = (params) => {
    let field = params.colDef.field;
    let width = params.width;
    saveTableSettings("online", "Main", field, width);
  };

  return (
    <>
      <Paper
        sx={{ height: isFullscreen ? "100vh" : "95vh", width: "100%", mt: 0.5 }}
        elevation={4}
      >
        <BaseDataGrid
          rows={rows}
          columns={columns}
          slots={{ toolbar: BaseToolbar }}
          apiRef={apiRef}
          slotProps={{
            toolbar: {
              extraActions,
            },
          }}
          getRowHeight={() => "auto"}
          getRowClassName={getRowClassName}
          checkboxSelection
          onColumnResize={handleColumnResize}
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={(ids) => {
            setSelectionModal(ids);
            handleSelectionChange(ids);
          }}
          loading={tableDataLoading}
          onSortModelChange={handleSortModelChange}
          onSearchModelChange={handleSearchModelChange}
          onFilterModelChange={handleFilterModelChange}
          processRowUpdate={processRowUpdate}
        />
      </Paper>
      <ArticleView
        open={openView}
        setOpen={setOpenView}
        clickedArticle={clickedArticle}
      />

      <SimilarArticles
        deletePermission={deletePermission}
        open={open}
        setOpen={setOpen}
        params={params}
        setParams={setParams}
      />
      <SummaryEdition
        editSummaryDetails={editSummaryDetails}
        setEditSummaryDetails={setEditSummaryDetails}
        mediaType="online"
        fetchMainTableData={handleFetchMainData}
        summaryWiseData={summaryWise}
      />
      <TagManagementDialog
        open={openTagDialog}
        onClose={() => setOpenTagDialog(false)}
        clientId={selectedClient}
        articleType="online"
        selectedArticles={selectionModal.map((index) => tableData[index])}
        onSuccess={() => {
          setOpenTagDialog(false);
          handleFetchMainData();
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
        mediaType="online"
        record={topNewsDialog.record}
        clientId={selectedClient}
        idKey="socialFeedId"
      />
      <QC1TableCustomizationModal
        open={openCustomization}
        handleClose={() => setOpenCustomization(false)}
      />
    </>
  );
};

MainTable.propTypes = {
  tableData: PropTypes.array.isRequired,
  tableDataLoading: PropTypes.bool.isRequired,
  selectionModal: PropTypes.array.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  handleSelectionChange: PropTypes.func.isRequired,
  handleRowClick: PropTypes.func.isRequired,
  getRowClassName: PropTypes.func.isRequired,
  processRowUpdate: PropTypes.func.isRequired,
  sortedFilteredRows: PropTypes.array,
  setSortedFilteredRows: PropTypes.func,
  handleSave: PropTypes.func,
  savePermission: PropTypes.bool,
  deletePermission: PropTypes.bool,
  handleFetchMainData: PropTypes.func,
  summaryWise: PropTypes.object,
  isSummaryWiseDisabled: PropTypes.bool,
  selectedClient: PropTypes.string,
};

export default MainTable;
