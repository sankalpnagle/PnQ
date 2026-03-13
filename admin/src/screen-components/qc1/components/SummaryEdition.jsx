import { useCallback, useRef, useState, useMemo } from "react";
import PropTypes from "prop-types";
import SaveIcon from "@mui/icons-material/Save";
import {
  Box,
  Chip,
  Typography,
  Paper,
  alpha,
  Snackbar,
  Button,
} from "@mui/material";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { useGridApiRef } from "@mui/x-data-grid";
import ShinyThumbnail from "../printPage/components/ThumbnailShine";
import { Search } from "@mui/icons-material";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import toast from "react-hot-toast";
import { updatePrintDetailsSummary } from "../../../api/qc1/print/print";
import { updateOnlineDetailsSummary } from "../../../api/qc1/online/online";
import MuiAlert from "@mui/material/Alert";
import StatTable from "./StatTable";
import { keyframes } from "@mui/system";
import useSummaryColumns from "../hook/useSummaryColumns";
import SummaryRowEditModal from "./SummaryRowEditModal";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const dotBlink = keyframes`
  0%   { opacity: 1; transform: scale(1); }
  50%  { opacity: .25; transform: scale(.85); }
  100% { opacity: 1; transform: scale(1); }
`;

const rowPulse = keyframes`
  0%   { box-shadow: inset 0 0 0 0 rgba(25,118,210,.25); }
  50%  { box-shadow: inset 0 0 0 3px rgba(25,118,210,.25); }
  100% { box-shadow: inset 0 0 0 0 rgba(25,118,210,.25); }
`;

const THUMBNAIL_COLUMN = {
  field: "thumbnail",
  headerName: "Thumbnail",
  width: 120,
  height: 100,
  renderCell: (params) => (
    <div style={{ display: "flex", alignItems: "flex-start", height: "100%" }}>
      <ShinyThumbnail src={params.row.thumbnail} />
    </div>
  ),
};

const SummaryEdition = ({
  editSummaryDetails,
  setEditSummaryDetails,
  mediaType,
  fetchMainTableData,
  summaryWiseData,
}) => {
  const { BASE_COLUMNS } = useSummaryColumns();
  const [editingRowId, setEditingRowId] = useState(null);
  const [hasUnsavedRows, setHasUnsavedRows] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [statsData, setStatsData] = useState([]);
  const [showStats, setShowStats] = useState(false);
  const [editModalRow, setEditModalRow] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };
  const unsavedChangesRef = useRef({
    unsavedRows: {},
    rowsBeforeChange: {},
  });

  const apiRef = useGridApiRef();
  // keys to be mapped print or online
  const isOnline = mediaType === "online";

  // data rows mediaWise
  const rows = useMemo(() => {
    const dataArray = Array.isArray(summaryWiseData?.data)
      ? summaryWiseData.data
      : [];
    return dataArray.map((row) => ({
      id: row._id,
      articleId: row.articleId,
      articleDate: row.articleDate,
      companyId: row?.company?.id,
      companyName: row?.company?.name,
      summary: row?.tagInfo?.detailSummary,
      headline: row?.articleCol?.articleData?.headlines,
      journalist: row?.articleCol?.articleInfo?.journalist || "",
      thumbnail: row?.thumbnail,
      link: row?.link,
      mediaType: "print",
    }));
  }, [summaryWiseData]);

  const rowsForOnline = useMemo(() => {
    const dataArray = Array.isArray(summaryWiseData?.data)
      ? summaryWiseData.data
      : [];
    return dataArray.map((row) => ({
      id: row._id,
      articleId: row.socialFeedId,
      articleDate: row?.socialFeedData?.feedData?.feedDateTime,
      companyId: row?.company?.id,
      companyName: row?.company?.name,
      summary: row?.tagInfo?.detailSummary,
      headline: row?.socialFeedData?.feedData?.headlineSnippet,
      journalist: row?.socialFeedData?.author?.name || "",
      thumbnail: row?.thumbnail,
      link: row?.socialFeedData?.feedInfo?.link,
      mediaType: "online",
    }));
  }, [summaryWiseData]);

  // Enhanced extra actions with better styling
  const extraActions = useMemo(
    () => [
      {
        label: isSaving ? "Saving..." : "Save Changes",
        tooltip: "Save all unsaved changes",
        icon: <SaveIcon fontSize="small" />,
        onClick: async () => {
          try {
            setIsSaving(true);
            const changedRows = unsavedChangesRef.current.unsavedRows;
            if (!changedRows || Object.keys(changedRows).length === 0) {
              toast("No changes to save");
              return;
            }
            const updateData = Object.values(changedRows).map((article) => ({
              articleId: article.articleId,
              companyId: article.companyId,
              summary: article.summary,
              headline: article.headline,
              author: article.journalist,
            }));

            const data = {
              qcType: "QC2",
              updateData,
            };
            if (isOnline) {
              const response = await updateOnlineDetailsSummary(data);
              setStatsData(response);
            } else {
              const response = await updatePrintDetailsSummary(data);
              setStatsData(response);
            }
            setSnackbar({
              open: true,
              message: "Summaries saved successfully",
              severity: "success",
            });
            unsavedChangesRef.current = {
              unsavedRows: {},
              rowsBeforeChange: {},
            };
            setHasUnsavedRows(false);
            if (typeof fetchMainTableData === "function") {
              fetchMainTableData(null, null, true);
            }
          } catch (error) {
            toast.error("Something went wrong");
            setSnackbar({
              open: true,
              message: "Something went wrong",
              severity: "error",
            });
          } finally {
            setIsSaving(false);
          }
        },
        condition: hasUnsavedRows,
        disabled: isSaving,
      },
      {
        label: "Search",
        tooltip: "Search Data",
        icon: <Search fontSize="small" />,
        onClick: () => fetchMainTableData(null, null, true),
        disabled: summaryWiseData?.loading,
      },
    ],
    [hasUnsavedRows, fetchMainTableData, summaryWiseData, isSaving, isOnline]
  );

  const processRowUpdate = useCallback((newRow, oldRow) => {
    try {
      const rowId = newRow.id;

      unsavedChangesRef.current.unsavedRows[rowId] = newRow;

      if (!unsavedChangesRef.current.rowsBeforeChange[rowId]) {
        unsavedChangesRef.current.rowsBeforeChange[rowId] = oldRow;
      }

      setHasUnsavedRows(true);

      return newRow;
    } catch (error) {
      console.error("Error processing row update:", error);
      return oldRow;
    }
  }, []);

  const onClose = useCallback(() => {
    setEditSummaryDetails(false);
  }, [setEditSummaryDetails]);

  const getRowClassName = useCallback(
    (params) => {
      const classes = [];
      if (unsavedChangesRef.current.unsavedRows[params.row.id])
        classes.push("highlight-row");
      if (params.id === editingRowId) classes.push("row-editing");
      return classes.join(" ");
    },
    [editingRowId]
  );

  // Optimized getColumns with useMemo
  const columns = useMemo(() => {
    const base =
      mediaType === "print"
        ? [
            BASE_COLUMNS[0],
            BASE_COLUMNS[1],
            THUMBNAIL_COLUMN,
            ...BASE_COLUMNS.slice(2),
          ]
        : BASE_COLUMNS;

    const withCustoms = base.map((col) => {
      // Blink for company name
      if (col.field === "companyName") {
        return {
          ...col,
          renderCell: (params) => {
            const isEditing = params.id === editingRowId;
            return (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    animation: isEditing
                      ? `${dotBlink} 1s ease-in-out infinite`
                      : "none",
                  }}
                />
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "text.primary",
                    fontSize: "0.875rem",
                  }}
                >
                  {params.value}
                </Typography>
              </Box>
            );
          },
        };
      }

      // Format articleDate
      if (col.field === "articleDate") {
        return {
          ...col,
          renderCell: (params) => (
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: "text.primary",
                fontSize: "0.875rem",
                lineHeight: 1.4,
              }}
            >
              {formatMediaDate(params.value, mediaType)}
            </Typography>
          ),
        };
      }

      // Make link clickable
      if (col.field === "link") {
        return {
          ...col,
          renderCell: (params) =>
            params.value ? (
              <a
                href={
                  params.row.mediaType === "online"
                    ? params.value
                    : `${window.location.origin}/articleView/download-file/${params.value}`
                }
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "var(--primary)",
                  textDecoration: "underline",
                  fontSize: "0.85rem",
                  wordBreak: "break-word",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                link
              </a>
            ) : (
              "-"
            ),
        };
      }

      return col;
    });

    return withCustoms;
  }, [mediaType, editingRowId, BASE_COLUMNS]);

  // Enhanced slot props with better styling
  const slotProps = useMemo(
    () => ({
      toolbar: {
        extraActions,
        sx: {
          backgroundColor: "var(--muted)",
          borderBottom: `1px solid var(--border)`,
          padding: 2,
        },
      },
    }),
    [extraActions]
  );

  const handleOpenEditModal = useCallback((row) => {
    setEditModalRow(row);
    setIsEditModalOpen(true);
    setEditingRowId(row.id);
  }, []);

  const handleCloseEditModal = useCallback(() => {
    setIsEditModalOpen(false);
    setEditModalRow(null);
    setEditingRowId(null);
  }, []);

  const handleSaveEditModal = useCallback(
    (updates) => {
      if (!editModalRow) return;
      const updatedRow = { ...editModalRow, ...updates };
      const processedRow = processRowUpdate(updatedRow, editModalRow);
      if (processedRow && apiRef.current) {
        apiRef.current.updateRows([processedRow]);
      }
      setIsEditModalOpen(false);
      setEditModalRow(null);
      setEditingRowId(null);
    },
    [editModalRow, processRowUpdate, apiRef]
  );

  return (
    <BaseSlideModal
      open={editSummaryDetails}
      onClose={onClose}
      showCloseIcon
      size="xxl"
      height={"99vh"}
      title={
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            variant="h5"
            sx={{ fontWeight: 600, color: "text.primary" }}
          >
            Bulk CompanyWise Summary Edit
          </Typography>
          {hasUnsavedRows && (
            <Chip
              label="Unsaved Changes"
              size="small"
              color="warning"
              sx={{ fontSize: "0.75rem" }}
            />
          )}
        </Box>
      }
    >
      <Paper
        elevation={0}
        sx={{
          height: "95vh",
          backgroundColor: BACKGROUND_COLORS.offWhite,
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <BaseDataGrid
          apiRef={apiRef}
          rows={isOnline ? rowsForOnline : rows}
          columns={columns}
          sx={{
            "& .highlight-row": {
              backgroundColor: (theme) =>
                alpha(theme.palette.warning.main, 0.06),
            },
            "& .row-editing": {
              backgroundColor: (theme) => alpha(theme.palette.info.light, 0.12),
              animation: `${rowPulse} 1.4s ease-in-out infinite`,
              transition: "background-color .2s ease",
            },
          }}
          slots={{
            toolbar: BaseToolbar,
          }}
          loading={summaryWiseData?.loading}
          slotProps={slotProps}
          getRowClassName={getRowClassName}
          processRowUpdate={processRowUpdate}
          getRowHeight={() => "auto"}
          isCellEditable={() => false}
          onRowDoubleClick={(params, event) => {
            event.defaultMuiPrevented = true;
            handleOpenEditModal(params.row);
          }}
        />
      </Paper>

      <SummaryRowEditModal
        open={isEditModalOpen}
        row={editModalRow}
        mediaType={mediaType}
        onClose={handleCloseEditModal}
        onSave={handleSaveEditModal}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={7000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MuiAlert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}{" "}
          <Button onClick={() => setShowStats(true)}>
            Click to see Stats.
          </Button>
        </MuiAlert>
      </Snackbar>
      <StatTable
        open={showStats}
        onClose={() => setShowStats(false)}
        data={statsData}
      />
    </BaseSlideModal>
  );
};

SummaryEdition.propTypes = {
  editSummaryDetails: PropTypes.bool.isRequired,
  setEditSummaryDetails: PropTypes.func.isRequired,
  mediaType: PropTypes.oneOf(["print", "online"]).isRequired,
  fetchMainTableData: PropTypes.func,
  summaryWiseData: PropTypes.shape({
    data: PropTypes.array,
    loading: PropTypes.bool,
  }),
};

SummaryEdition.defaultProps = {
  fetchMainTableData: undefined,
  summaryWiseData: { data: [], loading: false },
};

export default SummaryEdition;
