import { useMemo } from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";

const StatGrid = ({ statsData = [] }) => {
  const sortedStats = useMemo(() => {
    return [...statsData].sort((a, b) => b.articles - a.articles);
  }, [statsData]);

  const columns = [
    { field: "date", headerName: "Date", width: 150 },
    { field: "publication", headerName: "Publication", width: 250 },
    { field: "articles", headerName: "Articles", width: 150 },
    { field: "sourceName", headerName: "Source", width: 150 },
  ];

  return (
    <Box sx={{ width: "100%", height: "500px" }}>
      <BaseDataGrid
        columns={columns}
        rows={sortedStats}
        density="compact"
        slots={{ toolbar: BaseToolbar }}
      />
    </Box>
  );
};
StatGrid.propTypes = {
  statsData: PropTypes.array.isRequired,
};
export default StatGrid;
