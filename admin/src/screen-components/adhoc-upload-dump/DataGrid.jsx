import PropTypes from "prop-types";
import { Box } from "@mui/material";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";

const DataGrid = ({ columns = [], rows = [], loading, extraActions = [] }) => {
  return (
    <Box sx={{ height: "80vh" }}>
      <BaseDataGrid
        rows={rows}
        columns={columns}
        density="compact"
        loading={loading}
        slots={{ toolbar: BaseToolbar }}
        slotProps={{
          toolbar: {
            extraActions,
          },
        }}
      />
    </Box>
  );
};
DataGrid.propTypes = {
  columns: PropTypes.array.isRequired,
  rows: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  extraActions: PropTypes.array,
};
export default DataGrid;