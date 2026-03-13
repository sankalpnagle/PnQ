import PropTypes from "prop-types";
import { useMemo, useState } from "react";
import { Box, Typography, Paper, Grid, Tabs, Tab } from "@mui/material";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import Chart from "react-apexcharts";
import QuickFilters from "./QuickFilters";
import { BACKGROUND_COLORS } from "../../constants/colors";

const PublicationReportGrid = ({ loading, reports = {} }) => {
  const [quickFilter, setQuickFilter] = useState("all");
  const [activeTab, setActiveTab] = useState(0);

  const handleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setQuickFilter(newFilter);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const { columns, rows, chartData } = useMemo(() => {
    const result = reports?.result || [];

    if (!result.length) {
      return { columns: [], rows: [], chartData: null };
    }

    // Collect all unique page numbers that actually have data
    const allPages = new Set();
    result.forEach((item) => {
      if (item.pages && typeof item.pages === "object") {
        Object.entries(item.pages).forEach(([page, count]) => {
          // Only add page if it has actual data
          if (count > 0) {
            allPages.add(page);
          }
        });
      }
    });

    // Sort page numbers numerically
    const sortedPages = Array.from(allPages).sort(
      (a, b) => Number(a) - Number(b)
    );

    // Build columns
    const cols = [
      {
        field: "date",
        headerName: "Date",
        width: 130,
        sortable: true,
        renderCell: (params) => (
          <Box fontWeight={600} color="text.primary">
            {params.value}
          </Box>
        ),
      },
      {
        field: "publicationName",
        headerName: "Publication",
        width: 250,
        renderCell: (params) => (
          <Box fontWeight={700} color="text.primary">
            {params.value}
          </Box>
        ),
      },
      {
        field: "total",
        headerName: "Total",
        width: 110,
        sortable: true,
        align: "center",
        headerAlign: "center",
        renderCell: (params) => (
          <Box
            fontWeight={800}
            fontSize="1rem"
            color="success.main"
            sx={{
              backgroundColor: "success.lighter",
              px: 2,
              py: 0.5,
              borderRadius: 1,
            }}
          >
            {params.value || 0}
          </Box>
        ),
      },
    ];

    // Add columns for each page that has data
    sortedPages.forEach((page) => {
      cols.push({
        field: `page${page}`,
        headerName: `PG ${page}`,
        width: 80,
        align: "center",
        headerAlign: "center",
        sortable: true,
        renderCell: (params) => {
          const pageNum = Number(page);
          const count = params.value || 0;
          const isLowPage = pageNum < 25 && count < 10 && count > 0;

          return (
            <Box
              fontWeight={params.value > 0 ? 600 : 400}
              color={
                isLowPage
                  ? "error.main"
                  : params.value > 0
                    ? "info.main"
                    : "text.disabled"
              }
              sx={{
                ...(params.value > 0 && {
                  backgroundColor: isLowPage ? "error.lighter" : "info.lighter",
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1,
                }),
              }}
            >
              {params.value || "-"}
            </Box>
          );
        },
      });
    });

    // Build rows
    const rowsData = result.map((item, index) => {
      const row = {
        id: `${item.publicationId}-${item.date}-${index}`,
        date: item.date,
        publicationId: item.publicationId,
        publicationName: item.publicationName,
        total: 0,
      };

      // Add page counts only for pages that have data
      if (item.pages && typeof item.pages === "object") {
        Object.entries(item.pages).forEach(([page, count]) => {
          if (count > 0) {
            row[`page${page}`] = count;
            row.total += count;
          }
        });
      }

      return row;
    });

    // Sort by total in descending order (highest first)
    let sortedRows = rowsData.sort((a, b) => b.total - a.total);

    // Apply quick filters
    let filteredRows = [...sortedRows];
    if (quickFilter === "top5") {
      filteredRows = sortedRows.slice(0, 5);
    } else if (quickFilter === "top10") {
      filteredRows = sortedRows.slice(0, 10);
    } else if (quickFilter === "least5") {
      filteredRows = sortedRows.slice(-5).reverse();
    } else if (quickFilter === "least10") {
      filteredRows = sortedRows.slice(-10).reverse();
    }

    // Prepare chart data
    const chartCategories = filteredRows
      .slice(0, 10)
      .map((row) => row.publicationName);
    const chartSeries = [
      {
        name: "Total Articles",
        data: filteredRows.slice(0, 10).map((row) => row.total),
      },
    ];

    return {
      columns: cols,
      rows: filteredRows,
      chartData: { chartCategories, chartSeries },
    };
  }, [reports, quickFilter]);

  if (!reports?.result || reports.result.length === 0) {
    return (
      <Box p={2}>
        <Typography>No data available</Typography>
      </Box>
    );
  }

  const chartOptions = {
    chart: {
      type: "bar",
      toolbar: {
        show: true,
      },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "60%",
        borderRadius: 8,
        dataLabels: {
          position: "top",
        },
      },
    },
    dataLabels: {
      enabled: true,
      offsetY: -20,
      style: {
        fontSize: "12px",
        colors: ["var(--foreground)"],
      },
    },
    stroke: {
      show: true,
      width: 2,
      colors: ["transparent"],
    },
    xaxis: {
      categories: chartData?.chartCategories || [],
      labels: {
        rotate: -45,
        rotateAlways: true,
        style: {
          fontSize: "11px",
        },
      },
    },
    yaxis: {
      title: {
        text: "Total Articles",
      },
    },
    fill: {
      type: "gradient",
      gradient: {
        shade: "light",
        type: "vertical",
        shadeIntensity: 0.5,
        gradientToColors: ["var(--primary)"],
        inverseColors: false,
        opacityFrom: 0.85,
        opacityTo: 0.55,
        stops: [0, 100],
      },
    },
    tooltip: {
      y: {
        formatter: function (val) {
          return val + " articles";
        },
      },
    },
    colors: ["var(--primary)"],
  };

  return (
    <Box>
      <QuickFilters
        selectedFilter={quickFilter}
        onFilterChange={handleFilterChange}
      />

      <Paper
        variant="outlined"
        sx={{
          mt: 2,
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          borderRadius: 2,
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            px: 2,
            pt: 1,
          }}
        >
          <Tab label="Detailed Report" />
          <Tab label="Analytics & Charts" />
        </Tabs>

        {/* Detailed Report Tab */}
        {activeTab === 0 && (
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom fontWeight={700} mb={2}>
              Detailed Report
            </Typography>
            <Box sx={{ height: 500, width: "100%" }}>
              <BaseDataGrid
                rows={rows}
                columns={columns}
                loading={loading}
                density="compact"
                slots={{ toolbar: BaseToolbar }}
              />
            </Box>
          </Box>
        )}

        {/* Analytics & Charts Tab */}
        {activeTab === 1 && (
          <Box sx={{ p: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                    borderRadius: 2,
                    height: "100%",
                  }}
                >
                  <Typography variant="h6" gutterBottom fontWeight={700} mb={2}>
                    Publication Performance
                  </Typography>
                  <Chart
                    options={chartOptions}
                    series={chartData?.chartSeries || []}
                    type="bar"
                    height={350}
                  />
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                    borderRadius: 2,
                    height: "100%",
                  }}
                >
                  <Typography variant="h6" gutterBottom fontWeight={700} mb={2}>
                    Summary Statistics
                  </Typography>
                  <Box display="flex" flexDirection="column" gap={2} mt={3}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      p={2}
                      sx={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        borderRadius: 2,
                        color: BACKGROUND_COLORS.white,
                      }}
                    >
                      <Typography fontWeight={600}>
                        Total Publications
                      </Typography>
                      <Typography variant="h4" fontWeight={800}>
                        {rows.length}
                      </Typography>
                    </Box>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      p={2}
                      sx={{
                        background:
                          "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                        borderRadius: 2,
                        color: BACKGROUND_COLORS.white,
                      }}
                    >
                      <Typography fontWeight={600}>Total Articles</Typography>
                      <Typography variant="h4" fontWeight={800}>
                        {rows.reduce((sum, row) => sum + row.total, 0)}
                      </Typography>
                    </Box>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      p={2}
                      sx={{
                        background:
                          "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                        borderRadius: 2,
                        color: BACKGROUND_COLORS.white,
                      }}
                    >
                      <Typography fontWeight={600}>
                        Average per Publication
                      </Typography>
                      <Typography variant="h4" fontWeight={800}>
                        {(
                          rows.reduce((sum, row) => sum + row.total, 0) /
                          rows.length || 0
                        ).toFixed(1)}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

PublicationReportGrid.propTypes = {
  reports: PropTypes.object,
  loading: PropTypes.bool.isRequired,
};

export default PublicationReportGrid;
