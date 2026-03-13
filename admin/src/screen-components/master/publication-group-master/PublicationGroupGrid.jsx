import PropTypes from "prop-types";
import { Box } from "@mui/material";
import { GridActionsCellItem } from "@mui/x-data-grid";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { Fragment, useState } from "react";
import PublicationGroupAddEditModal from "./PublicationGroupAddEditModal";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseChip from "../../../@core/MUI-Core/BaseChip";
import { green, orange } from "@mui/material/colors";

const PublicationGroupGrid = ({
  publicationData = [],
  loading,
  setSelectedItems,
  setFetchAfterSave = () => {},
  selectionModal,
  setSelectionModal,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleOpen = (row) => {
    setSelectedRow(row);
    setOpen(true);
  };
  const handleClose = () => {
    setSelectedRow(null);
    setOpen(false);
  };

  const columns = [
    {
      field: "editNote",
      headerName: "Edit Note",
      sortable: false,
      width: 100,
      renderCell: (params) => (
        <GridActionsCellItem
          icon={<EditNoteIcon />}
          label="Edit"
          sx={{ color: "primary.main" }}
          onClick={() => handleOpen(params.row)}
        />
      ),
    },
    {
      field: "pubGroupId",
      headerName: "Group ID",
    },
    {
      field: "pubGroupName",
      headerName: "Group Name",
      width: 300,
    },

    {
      field: "countryName",
      headerName: "Country",
      width: 200,
    },
    {
      field: "isActive",
      headerName: "Active",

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

  const rows = publicationData.map((item, index) => ({
    id: index,
    ...item,
  }));

  const handleSelectionChange = (newSelectionIds) => {
    const selectedRows = publicationData.filter((row, index) =>
      newSelectionIds.includes(index)
    );

    setSelectedItems(selectedRows);
    setSelectionModal(newSelectionIds);
  };

  return (
    <Fragment>
      <Box sx={{ height: "80vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          pageSize={5}
          density="compact"
          exportFilename={`publication-group-master`}
          checkboxSelection
          loading={loading}
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={handleSelectionChange}
          slots={{ toolbar: BaseToolbar }}
        />
      </Box>
      <PublicationGroupAddEditModal
        open={open}
        handleClose={handleClose}
        row={selectedRow}
        fromWhere="Edit"
        setFetchAfterSave={setFetchAfterSave}
      />
    </Fragment>
  );
};

PublicationGroupGrid.propTypes = {
  publicationData: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  setFetchAfterSave: PropTypes.func,
  selectionModal: PropTypes.array,
  setSelectionModal: PropTypes.func,
};
export default PublicationGroupGrid;
