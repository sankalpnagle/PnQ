import { EditNote } from "@mui/icons-material";
import { Box, IconButton } from "@mui/material";
import PropTypes from "prop-types";
import { Fragment, useState } from "react";
import PrintAddModal from "./PrintAddModal";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";

const PrintGrid = ({
  loading,
  clusterData = [],
  selectedItems = [],
  setSelectedItems,
}) => {
  const [editOpen, setEditOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleEditOpen = (row) => {
    setEditOpen((prev) => !prev);
    setSelectedRow(row);
  };

  const handleEditClose = () => {
    setEditOpen(false);
  };

  const columns = [
    {
      field: "_",
      headerName: "Edit",
      renderCell: (params) => (
        <IconButton color="primary" onClick={() => handleEditOpen(params.row)}>
          <EditNote />
        </IconButton>
      ),
    },
    { field: "clusterId", headerName: "Cluster ID", width: 150 },
    { field: "clusterName", headerName: "Cluster Name", width: 200 },
  ];
  const rows = clusterData.map((i) => ({
    id: i.clusterId,
    ...i,
  }));

  const handleRowSelection = (newSelection) => {
    setSelectedItems(newSelection);
  };

  return (
    <Fragment>
      <Box sx={{ height: "70vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          checkboxSelection
          loading={loading}
          density="compact"
          slots={{ toolbar: BaseToolbar }}
          rowSelectionModel={selectedItems}
          onRowSelectionModelChange={handleRowSelection}
        />
      </Box>
      <PrintAddModal
        open={editOpen}
        handleClose={handleEditClose}
        fromWhere="Edit"
        row={selectedRow}
      />
    </Fragment>
  );
};

PrintGrid.propTypes = {
  loading: PropTypes.bool.isRequired,
  clusterData: PropTypes.arrayOf(PropTypes.object).isRequired,
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
};
export default PrintGrid;
