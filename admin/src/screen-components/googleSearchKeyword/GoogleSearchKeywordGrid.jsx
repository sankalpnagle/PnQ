import PropTypes from "prop-types";
import { Box, IconButton, Typography, Chip } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { useMemo, useState } from "react";
import AddEditDialog from "./AddEditDialog";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import { useApiMutation } from "../../hooks/useApiMutation";
import { snack } from "../../@core/providers/SnackProvider";
import { deleteMultipleGoogleSearchKeywords } from "../../api/googleSearchKeyword/googleSearchKeyword";

const GoogleSearchKeywordGrid = ({ data = [], loading, setData }) => {
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  const deleteMutation = useApiMutation(deleteMultipleGoogleSearchKeywords, {
    onSuccess: (res) => {
      const success =
        res?.processStatus?.statusCode === 1 ||
        res?.apiStatus?.statusCode === 1 ||
        res?.status === "success";

      if (success) {
        snack.success(
          res?.processStatus?.message || res?.message || "Deleted successfully"
        );

        setDeleteModalOpen(false);

        // Remove deleted items from the grid
        const deletedIds = selectedRows.map((row) => row.keywordId);
        setData((prev) =>
          prev.filter((item) => !deletedIds.includes(item._id))
        );
        setSelectedRow(null);
        setSelectedRows([]);
      } else {
        snack.error(
          res?.processStatus?.message ||
          res?.apiStatus?.message ||
          res?.message ||
          "Failed to delete keyword."
        );
      }
    },
    onError: () => {
      snack.error("Failed to delete keyword.");
    },
  });

  const handleEditOpen = (row) => {
    setSelectedRow(row);
    setOpenEdit(true);
  };

  const handleDeleteOpen = (row) => {
    setSelectedRow(row);
    setSelectedRows([row]);
    setDeleteModalOpen(true);
  };

  const handleDeleteModalClose = () => {
    setDeleteModalOpen(false);
    setSelectedRow(null);
  };

  const handleDelete = () => {
    const keywordIds = selectedRows.map((row) => row.keywordId);
    deleteMutation.mutate({ keywordIds });
  };
  // console.log(params.row);
  const handleBulkDelete = () => {
    if (selectedRows.length === 0) {
      snack.error("Please select at least one keyword to delete");
      return;
    }
    setDeleteModalOpen(true);
  };

  // Columns for the DataGrid
  const columns = [
    {
      field: "action",
      headerName: "Action",
      width: 120,
      renderCell: (params) => (
        <>
          <IconButton
            aria-label="edit"
            size="small"
            onClick={() => handleEditOpen(params.row)}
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
      field: "keyword",
      headerName: "Keyword",
      width: 700,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            whiteSpace: "pre-wrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "active",
      headerName: "Active",
      width: 120,
      renderCell: (params) =>
        params.value ? (
          <Chip
            icon={<CheckCircleIcon />}
            label="Active"
            color="success"
            size="small"
          />
        ) : (
          <Chip
            icon={<CancelIcon />}
            label="Inactive"
            color="error"
            size="small"
          />
        ),
    },
    {
      field: "companies",
      headerName: "Companies",
      width: 500,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", py: 0.5 }}>
          {params.value && params.value.length > 0 ? (
            params.value.map((company, index) => (
              <Chip
                key={index}
                label={company.name}
                size="small"
                variant="outlined"
                color="primary"
              />
            ))
          ) : (
            <Typography variant="body2" color="text.secondary">
              No companies
            </Typography>
          )}
        </Box>
      ),
    },
  ];

  const rows = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];

    return data.map((item, index) => ({
      id: item._id || index,
      keywordId: item._id || "",
      keyword: item.keywordInfo?.keyword || "",
      active: item.keywordInfo?.active || false,
      companies: item.companyInfo || [],
      companyInfo: item.companyInfo || [],
    }));
  }, [data]);

  const extraActions = [
    {
      label: "Delete Selected",
      tooltip: "Delete selected keywords",
      icon: <DeleteIcon fontSize="small" />,
      onClick: handleBulkDelete,
      condition: selectedRows.length > 0,
    },
  ];

  return (
    <>
      <Box sx={{ height: "80vh", width: "100%", mt: 2 }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          density="compact"
          loading={loading}
          checkboxSelection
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
        />
      </Box>

      <AddEditDialog
        open={openEdit}
        handleClose={() => {
          setOpenEdit(false);
          setSelectedRow(null);
        }}
        fromWhere="Edit"
        row={selectedRow}
        setData={setData}
      />

      <DeleteConfirmationDialog
        open={deleteModalOpen}
        onClose={handleDeleteModalClose}
        onDelete={handleDelete}
        loading={deleteMutation.isLoading}
      />
    </>
  );
};

GoogleSearchKeywordGrid.propTypes = {
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  setData: PropTypes.func.isRequired,
};

export default GoogleSearchKeywordGrid;
