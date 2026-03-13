import PropTypes from "prop-types";
import { Box, IconButton } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { Fragment, useState } from "react";
import OnlineEditModal from "./OnlineEditModal";
import { Download } from "@mui/icons-material";
import * as XLSX from "xlsx";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import BaseChip from "../../@core/MUI-Core/BaseChip";
import { green, orange } from "@mui/material/colors";

const OnlinePublicationGrid = ({
  publicationData = [],
  fetchLoading,
  setSelectedItems,
  selectionModal,
  setSelectionModal,
}) => {
  const [open, setOpen] = useState(false);
  const [rowId, setRowId] = useState(null);

  const handleOpen = (rowId) => {
    setRowId(rowId);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setRowId(null);
  };

  const handleSelectionChange = (newSelectionIds) => {
    const selectedRows = publicationData.filter((row, index) =>
      newSelectionIds.includes(index)
    );

    setSelectedItems(selectedRows);
    setSelectionModal(newSelectionIds);
  };

  const columns = [
    {
      field: "_",
      headerName: "Edit",
      width: 60,
      renderCell: (params) => (
        <IconButton onClick={() => handleOpen(params.row)}>
          <EditNoteIcon className="text-primary" />
        </IconButton>
      ),
    },
    {
      field: "publicationId",
      headerName: "Publication ID",
      width: 300,
    },
    { field: "publicationName", headerName: "Publication Name", width: 200 },
    { field: "publicationScore", headerName: "Publication Score", width: 180 },
    { field: "cityName", headerName: "City", width: 120 },
    { field: "language", headerName: "Language", width: 120 },
    {
      field: "isActive",
      headerName: "Active",
      width: 100,
      renderCell: (params) => (
        <BaseChip
          label={params.value === "Y" ? "Active" : "Inactive"}
          color={params.value === "Y" ? "success" : "warning"}
          sx={{
            borderColor: params.value === "Y" ? green[500] : orange[500],
            color: params.value === "Y" ? green[700] : orange[700],
            backgroundColor: params.value === "Y" ? green[50] : orange[50],
          }}
        />
      ),
    },
  ];

  const rows = publicationData.map((publication, index) => ({
    id: index,
    publicationId: publication.publicationId,
    publicationName: publication.publicationName,
    publicationScore: publication.publicationScore,
    isActive: publication.isActive,
    publicationType: publication.publicationType,
    cityName: publication.cityName,
    language: publication.language,
  }));

  const handleExport = () => {
    if (!rows || rows.length === 0) return;
    const allFields = Array.from(
      new Set(rows.flatMap((item) => Object.keys(item)))
    );

    const exportData = rows.map((item) => {
      const row = {};
      allFields.forEach((field) => {
        row[field] = item[field] ?? "";
      });
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Online Publications");

    XLSX.writeFile(workbook, "online_publications_export.xlsx");
  };

  const extraActions = [
    {
      label: "Export Required Columns",
      tooltip: "Export CSV",
      icon: <Download />,
      onClick: handleExport,
    },
  ];

  return (
    <Fragment>
      <Box sx={{ height: 600, width: "100%", mt: 1 }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          density="compact"
          exportFilename={`publication-master-online`}
          checkboxSelection
          loading={fetchLoading}
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={handleSelectionChange}
          slots={{ toolbar: BaseToolbar }}
          slotProps={{
            toolbar: {
              extraActions,
            },
          }}
        />
      </Box>
      <OnlineEditModal open={open} handleClose={handleClose} row={rowId} />
    </Fragment>
  );
};

OnlinePublicationGrid.propTypes = {
  publicationData: PropTypes.array.isRequired,
  fetchLoading: PropTypes.bool.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  selectionModal: PropTypes.array.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
};

export default OnlinePublicationGrid;
