import PropTypes from "prop-types";
import { Box, IconButton, Typography } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { useMemo, useState } from "react";
import KeywordView from "./KeywordView";
import AddEditDialog from "./AddEditDialog";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import BackTrackModal from "./BackTrackModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import usePermissions from "../../hooks/usePermissions";
import { snack } from "../../@core/providers/SnackProvider";
import { removeCompanyKeywords } from "../../api/keywordBoolean/keywordBoolean";
import { deleteMultipleBoolean } from "../../api/keywordBoolean/elasticBoolean";
import { exportBooleanKeywordsWithAllLanguages } from "./utils";

const BooleanGrid = ({ data = [], loading, setData, selectedClient }) => {
  const [openEditOrView, setOpenEditOrView] = useState({
    edit: false,
    view: false,
  });
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [backTrackModalOpen, setBackTrackModalOpen] = useState(false);

  const { buttonsPermission } = usePermissions("BooleanKeyword");

  const handleOpen = (row, mode) => {
    setSelectedRow(row);
    setOpenEditOrView((prev) => ({ ...prev, [mode]: true }));
  };

  const handleDeleteOpen = (row) => {
    setSelectedRow(row);
    setDeleteModalOpen(true);
  };

  const handleDeleteModalClose = () => {
    setDeleteModalOpen(false);
    setSelectedRow(null);
  };

  const handleDelete = async () => {
    if (!selectedRow?.companyId) return;

    try {
      // Delete from MongoDB first
      const mongoResult = await removeCompanyKeywords(selectedRow.companyId);

      // Check if MongoDB deletion was successful
      const success =
        mongoResult?.processStatus?.statusCode === 1 ||
        mongoResult?.apiStatus?.statusCode === 1;

      if (success) {
        try {
          // Then delete from Elastic
          await deleteMultipleBoolean(selectedRow.companyId);

          snack.success(
            "Keywords deleted successfully from both MongoDB and Elastic"
          );
        } catch (elasticError) {
          snack.error("MongoDB deleted but Elastic deletion failed");
        }

        // Update UI state
        setDeleteModalOpen(false);
        setSelectedRow(null);
        setData((prev) =>
          prev.filter(
            (item) => item.companyInfo.companyId !== selectedRow.companyId
          )
        );
      } else {
        snack.error(
          mongoResult?.processStatus?.message ||
            mongoResult?.apiStatus?.message ||
            "Failed to delete keywords from MongoDB"
        );
      }
    } catch (error) {
      snack.error("Failed to delete keywords");
    }
  };

  // Custom export function with all language keywords
  const handleExportWithAllLanguages = () => {
    exportBooleanKeywordsWithAllLanguages(data, snack, selectedClient);
  };

  // Columns for the DataGrid
  const columns = [
    {
      field: "action",
      headerName: "Action",
      renderCell: (params) => (
        <>
          <IconButton
            aria-label="edit"
            onClick={() => handleOpen(params.row, "edit")}
          >
            <EditNoteIcon />
          </IconButton>
          <IconButton
            aria-label="delete"
            size="small"
            onClick={() => handleDeleteOpen(params.row)}
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
    },
    {
      field: "companyName",
      headerName: "Company",
      width: 280,
      renderCell: (params) => (
        <Typography
          variant="body2"
          fontWeight={700}
          sx={{
            color: "primary.main",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "englishKeyWord",
      headerName: "Boolean",
      width: 1000,
    },
    {
      field: "keyword",
      headerName: "Keyword View",
      renderCell: (params) => (
        <IconButton
          aria-label="view"
          onClick={() => handleOpen(params.row, "view")}
        >
          <VisibilityIcon />
        </IconButton>
      ),
    },
  ];

  const rows = useMemo(() => {
    if (!data) return [];

    return data.map((item, index) => ({
      id: index,
      companyName: item.companyInfo?.companyName || "",
      companyId: item.companyInfo?.companyId || "",
      englishKeyWord:
        item.booleanInfo?.includeQuery?.find(
          (i) => i.langId === "en" && i.isValid === "Y"
        )?.query || "",
      includeQuery: item.booleanInfo.includeQuery,
      excludeQuery: item.booleanInfo.excludeQuery,
    }));
  }, [data]);

  const extraActions = [
    {
      label: "Export",
      tooltip: "Export with all language ",
      icon: <FileDownloadIcon />,
      onClick: handleExportWithAllLanguages,
      condition: buttonsPermission?.export === "Yes",
    },
    // {
    //   label: "Back Track",
    //   tooltip: "Company Backtrack",
    //   icon: <EditNoteIcon fontSize="small" />,
    //   onClick: () => setBackTrackModalOpen(true),
    //   condition: selectedRows,
    // },
  ];

  return (
    <>
      <Box style={{ height: "80vh", width: "100%", marginTop: 4 }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          density="compact"
          loading={loading}
          checkboxSelection
          exportFilename={`boolean-keyword-${selectedClient}`}
          onRowSelectionModelChange={(newSelection) => {
            const selectedRowsData = rows.filter((row) =>
              newSelection.includes(row.id)
            );
            setSelectedRows(selectedRowsData);
          }}
          slots={{
            toolbar: BaseToolbar,
          }}
          slotProps={{
            toolbar: {
              extraActions,
            },
          }}
          disableExport={true}
        />
      </Box>
      <KeywordView
        open={openEditOrView.view}
        handleClose={() =>
          setOpenEditOrView({
            edit: false,
            view: false,
          })
        }
        row={selectedRow}
      />
      <AddEditDialog
        open={openEditOrView.edit}
        handleClose={() =>
          setOpenEditOrView({
            edit: false,
            view: false,
          })
        }
        fromWhere="Edit"
        row={selectedRow}
      />

      <DeleteConfirmationDialog
        open={deleteModalOpen}
        onClose={handleDeleteModalClose}
        onDelete={handleDelete}
      />

      <BackTrackModal
        open={backTrackModalOpen}
        onClose={() => setBackTrackModalOpen(false)}
        selectedCompanies={selectedRows}
      />
    </>
  );
};

BooleanGrid.propTypes = {
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  setData: PropTypes.func,
  selectedClient: PropTypes.string,
};
export default BooleanGrid;
