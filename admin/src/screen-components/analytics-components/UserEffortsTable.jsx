import { Box } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { useMemo } from "react";

const UserEffortsTable = ({
  valueTwoRows = [],
  gridDataLoading,
  selectedHeaders,
}) => {
  const column2 = useMemo(() => {
    const columns = [{ field: "USERNAME", headerName: "Username", width: 150 }];
    if (selectedHeaders.includes("qc1")) {
      columns.push({ field: "QC1", headerName: "QC1", width: 150 });
    }
    if (selectedHeaders.includes("qc2")) {
      columns.push({ field: "QC2", headerName: "QC2", width: 150 });
    }
    columns.push({
      field: "TOTAL_HOURS",
      headerName: "Total Hours",
      width: 150,
    });
    return columns;
  }, [selectedHeaders]);
  return (
    <Box sx={{ height: "70vh", width: "100%", borderRadius: 2, p: 2 }}>
      <DataGrid
        rows={valueTwoRows}
        columns={column2}
        pageSize={5}
        density="compact"
        disableColumnFilter
        disableColumnSelector
        disableDensitySelector
        disableRowSelectionOnClick
        hideFooterSelectedRowCount
        slots={{ toolbar: GridToolbar }}
        slotProps={{
          toolbar: {
            showQuickFilter: false,
          },
        }}
        loading={gridDataLoading}
      />
    </Box>
  );
};

export default UserEffortsTable;
