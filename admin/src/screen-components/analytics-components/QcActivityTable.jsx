import { Box, Grid, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { DataGrid } from "@mui/x-data-grid";
import ExportButton from "./ExportButton";
import ViewToggleButton from "./ViewMode";
import { useState } from "react";
import ReactApexChart from "react-apexcharts";

const QcActivityTable = ({
  articleRows,
  competitionRows,
  articleDataColumn,
  competitionDataColumn,
  gridDataLoading,
  handleExportToExcel,
  articleData,
  competitionData,
}) => {
  const [viewMode, setViewMode] = useState("table");

  const formatChartData = (data, keyFormatter) => {
    const grouped = {};

    data.forEach((item) => {
      const key = keyFormatter(item);
      if (!grouped[key]) grouped[key] = {};
      if (!grouped[key][item.date]) grouped[key][item.date] = 0;
      grouped[key][item.date] += item.qc2Count;
    });

    return Object.entries(grouped).map(([name, dateCounts]) => ({
      name,
      data: Object.entries(dateCounts).map(([x, y]) => ({ x, y })),
    }));
  };

  const articleSeries = formatChartData(
    articleRows,
    ({ username }) => username
  );
  const competitionSeries = formatChartData(
    competitionRows,
    ({ username, media, companyName }) =>
      `${username} | ${media} | ${companyName}`
  );

  const commonChartOptions = {
    chart: { type: "area", stacked: true },
    xaxis: {
      type: "datetime",
      title: { text: "Date" },
      labels: { format: "yyyy-MM-dd" },
    },
    yaxis: {
      title: { text: "QC Count" },
    },
    tooltip: {
      shared: true,
      intersect: false,
      x: { format: "yyyy-MM-dd" },
      y: { formatter: (value) => `QC Count: ${value}` },
    },
    legend: { position: "top" },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth" },
  };

  const renderDataGrid = (title, rows, columns) => (
    <Grid item xs={12} md={6}>
      <Box sx={{ height: 450 }}>
        <Typography variant="h6" gutterBottom fontSize={"1em"}>
          {title}
        </Typography>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={gridDataLoading}
          density="compact"
        />
      </Box>
    </Grid>
  );

  const renderChart = (title, seriesData) => (
    <Grid item xs={12}>
      <Box sx={{ height: 450 }}>
        <Typography variant="h6" gutterBottom fontSize={"1em"}>
          {title}
        </Typography>
        <ReactApexChart
          type="area"
          height={400}
          options={commonChartOptions}
          series={seriesData}
        />
      </Box>
    </Grid>
  );

  return (
    <>
      <Box sx={{ display: "flex", gap: 1 }}>
        {viewMode === "table" && (
          <ExportButton
            handleExportToExcel={handleExportToExcel}
            articleData={articleData}
            competitionData={competitionData}
          />
        )}

        <ViewToggleButton viewMode={viewMode} setViewMode={setViewMode} />
      </Box>

      <Box sx={{ width: "100%" }}>
        <Grid container spacing={2}>
          {viewMode === "table" ? (
            <>
              {renderDataGrid("Articles", articleRows, articleDataColumn)}
              {renderDataGrid(
                "Competition",
                competitionRows,
                competitionDataColumn
              )}
            </>
          ) : (
            <>
              {renderChart("Articles", articleSeries)}
              {renderChart("Competition", competitionSeries)}
            </>
          )}
        </Grid>
      </Box>
    </>
  );
};

QcActivityTable.propTypes = {
  articleRows: PropTypes.array.isRequired,
  competitionRows: PropTypes.array.isRequired,
  articleDataColumn: PropTypes.array.isRequired,
  competitionDataColumn: PropTypes.array.isRequired,
  gridDataLoading: PropTypes.bool.isRequired,
  handleExportToExcel: PropTypes.func.isRequired,
  articleData: PropTypes.object,
  competitionData: PropTypes.object,
};

export default QcActivityTable;
