import PropTypes from "prop-types";
import { Box, IconButton, Typography } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { Fragment, useState } from "react";
import UserAddEditModal from "./UserAddEditModal";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseChip from "../../../@core/MUI-Core/BaseChip";
import { green, orange } from "@mui/material/colors";

const UserGrid = ({ loading, data = [], setSelectedItems }) => {
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectionModal, setSelectionModal] = useState([]);

  const rows = data.map((item) => ({
    id: item._id,
    ...item,
  }));

  const handleOpen = (row) => {
    setOpen((prev) => !prev);
    setSelectedRow(row);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedRow(null);
  };

  const handleSelectionModelChange = (newSelection) => {
    setSelectionModal(newSelection);
    const selectedRows = rows.filter((row) => newSelection.includes(row.id));
    setSelectedItems(selectedRows);
  };

  const columns = [
    {
      field: "edit",
      headerName: "Edit",
      renderCell: (params) => (
        <IconButton color="primary" onClick={() => handleOpen(params.row)}>
          <EditNoteIcon />
        </IconButton>
      ),
      width: 70,
      sortable: false,
      disableColumnMenu: true,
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
      width: 100,
    },
    {
      field: "userType",
      headerName: "User Type",
      width: 150,
      renderCell: (params) => (
        <Typography>{params.value === "CL" ? "Client" : "User"}</Typography>
      ),
    },
    { field: "userName", headerName: "User Name", width: 150 },
    { field: "loginName", headerName: "Login Name", width: 150 },
  ];

  return (
    <Fragment>
      <Box sx={{ height: "80vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          checkboxSelection
          density="compact"
          exportFilename={`user-master`}
          slots={{
            toolbar: BaseToolbar,
          }}
          loading={loading}
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={handleSelectionModelChange}
        />
      </Box>
      <UserAddEditModal
        open={open}
        handleClose={handleClose}
        row={selectedRow}
        fromWhere={"Edit"}
      />
    </Fragment>
  );
};

UserGrid.propTypes = {
  loading: PropTypes.bool.isRequired,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      userType: PropTypes.string.isRequired,
      userName: PropTypes.string.isRequired,
      loginName: PropTypes.string.isRequired,
      isActive: PropTypes.string.isRequired,
      _id: PropTypes.string.isRequired,
    })
  ).isRequired,
  selectedItems: PropTypes.array,
  setSelectedItems: PropTypes.func,
};

UserGrid.defaultProps = {
  loading: false,
  data: [],
};
export default UserGrid;
