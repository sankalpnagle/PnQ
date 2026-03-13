import PropTypes from "prop-types";
import { DataGrid } from "@mui/x-data-grid";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";

const SlicingDataGrid = ({
  onEdit = () => {},
  onDelete = () => {},
  onView = () => {},
  gridData = [],
  loading,
}) => {
  // Sample data
  const rows = gridData.map((item, index) => ({ id: index + 1, ...item }));

  // Column definitions
  const columns = [
    {
      field: "actions",
      headerName: "Actions",
      width: 120,
      renderCell: (params) => (
        <>
          <EditNoteIcon
            style={{ cursor: "pointer", marginRight: 8 }}
            onClick={(e) => onEdit(e, params)}
          />
          <DeleteIcon
            color="error"
            style={{ cursor: "pointer" }}
            onClick={(e) => onDelete(e, params)}
          />
        </>
      ),
    },
    {
      field: "config",
      headerName: "Config",
      width: 100,
      renderCell: (params) => (
        <VisibilityIcon
          style={{ cursor: "pointer" }}
          onClick={(e) => onView(e, params)}
        />
      ),
    },
    // {
    //   field: "isActive",
    //   headerName: "Active",
    //   width: 100,
    //   renderCell: (params) => (
    //     <Typography>{params.value === "Y" ? "Yes" : "No"}</Typography>
    //   ),
    // },
    {
      field: "captionName",
      headerName: "Caption",
      width: 200,
    },

    {
      field: "sourceCompanyName",
      headerName: "Source Company Name",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "destCompanyName",
      headerName: "Destination Company",
      flex: 1,
      minWidth: 200,
    },
  ];

  return (
    <div style={{ height: "70vh", width: "100%" }}>
      <DataGrid
        rows={rows}
        columns={columns}
        density="compact"
        disableRowSelectionOnClick
        loading={loading}
      />
    </div>
  );
};

SlicingDataGrid.propTypes = {
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onView: PropTypes.func,
  gridData: PropTypes.arrayOf(
    PropTypes.shape({
      captionName: PropTypes.string,
      sourceCompanyName: PropTypes.string,
      destCompanyName: PropTypes.string,
      isActive: PropTypes.string,
      // Add other expected fields here
    })
  ),
  loading: PropTypes.bool,
};
export default SlicingDataGrid;
