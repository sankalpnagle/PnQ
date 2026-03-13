import { Box } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import PropTypes from "prop-types";
import { useMemo, useState } from "react";
import ViewToggleButton from "./ViewMode";
import ReactApexChart from "react-apexcharts";
import { BACKGROUND_COLORS, TEXT_COLORS, ANALYTICS_GRADIENT_COLORS } from "../../constants/colors";

const LogsTable = ({ rows = [], gridDataLoading }) => {
  const [viewMode, setViewMode] = useState("table");

  const columns = useMemo(
    () => [
      { field: "username", headerName: "Username", width: 150 },
      { field: "timestamp", headerName: "Timestamp", width: 300 },
      { field: "activity", headerName: "Activity", width: 200 },
    ],
    []
  );

  const userCounts = useMemo(() => {
    const counts = {};
    rows.forEach(({ username }) => {
      counts[username] = (counts[username] || 0) + 1;
    });

    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([user, count]) => ({ name: user, count }));

    return {
      series: [
        {
          name: "Activity",
          data: sorted.map((item) => item.count),
        },
      ],
      categories: sorted.map((item) => item.name),
    };
  }, [rows]);

  return (
    <>
      <Box py={0.5}>
        <ViewToggleButton viewMode={viewMode} setViewMode={setViewMode} />
      </Box>

      <Box
        sx={{
          height: "75vh",
          width: "100%",
          borderRadius: 2,
          p: 2,
        }}
      >
        {viewMode === "table" ? (
          <DataGrid
            rows={rows}
            columns={columns}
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
                showQuickFilter: true,
              },
            }}
            loading={gridDataLoading}
          />
        ) : (
          <ReactApexChart
            type="bar"
            height={400}
            options={{
              chart: {
                type: "bar",
              },
              plotOptions: {
                bar: {
                  borderRadius: 0,
                  horizontal: true,
                  distributed: true,
                  barHeight: "80%",
                  isFunnel: true,
                },
              },
              colors: ANALYTICS_GRADIENT_COLORS,
              dataLabels: {
                enabled: true,
                formatter: (val, opt) =>
                  userCounts.categories[opt.dataPointIndex],
                dropShadow: {
                  enabled: true,
                },
                style: {
                  colors: [BACKGROUND_COLORS.white, TEXT_COLORS.primary],
                },
              },
              title: {
                text: "User Logs Pyramid",
                align: "center",
                style: {
                  color: TEXT_COLORS.primary,
                },
              },
              xaxis: {
                categories: userCounts.categories,
                labels: {
                  style: {
                    colors: TEXT_COLORS.primary,
                  },
                },
              },
              legend: {
                show: false,
              },
            }}
            series={userCounts.series}
          />
        )}
      </Box>
    </>
  );
};

LogsTable.propTypes = {
  rows: PropTypes.array.isRequired,
  gridDataLoading: PropTypes.bool.isRequired,
};

export default LogsTable;
