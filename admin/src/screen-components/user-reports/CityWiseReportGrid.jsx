import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Card,
  CardContent,
  LinearProgress,
  Tabs,
  Tab,
  Paper,
  Stack,
  Chip,
  Avatar,
  Grid,
  TextField,
  InputAdornment,
  Pagination,
} from "@mui/material";
import { LocationOn, BarChart, ViewList, Search } from "@mui/icons-material";
import { useMemo, useState } from "react";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import Chart from "react-apexcharts";

const CityWiseReportGrid = ({ loading, reports }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const rowsPerPage = 12;

  const cityData = useMemo(() => {
    if (!reports?.result || !Array.isArray(reports.result)) {
      return [];
    }
    // Sort by article count descending
    return [...reports.result].sort((a, b) => b.articleCount - a.articleCount);
  }, [reports]);

  // Filter city data based on search query
  const filteredCityData = useMemo(() => {
    if (!searchQuery.trim()) {
      return cityData;
    }
    const query = searchQuery.toLowerCase();
    return cityData.filter((city) => city.city.toLowerCase().includes(query));
  }, [cityData, searchQuery]);

  // Paginate filtered data
  const paginatedCityData = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return filteredCityData.slice(startIndex, endIndex);
  }, [filteredCityData, page]);

  const totalPages = Math.ceil(filteredCityData.length / rowsPerPage);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  // Flatten data for DataGrid
  const gridRows = useMemo(() => {
    const rows = [];
    cityData.forEach((city, cityIndex) => {
      if (city.articles && city.articles.length > 0) {
        city.articles.forEach((article, articleIndex) => {
          rows.push({
            id: `${cityIndex}-${articleIndex}`,
            city: city.city,
            articleId: article.id,
            publication: article.publication,
            createdBy: article.createdBy,
            articleCount: city.articleCount,
          });
        });
      } else {
        // If no articles, still show the city
        rows.push({
          id: `city-${cityIndex}`,
          city: city.city,
          articleId: "-",
          publication: "-",
          createdBy: "-",
          articleCount: city.articleCount,
        });
      }
    });
    return rows;
  }, [cityData]);

  // Chart data preparation
  const chartData = useMemo(() => {
    return cityData.map((city) => ({
      name: city.city,
      articles: city.articleCount,
    }));
  }, [cityData]);

  const columns = [
    {
      field: "city",
      headerName: "City",
      flex: 1.5,
      renderCell: (params) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <Avatar
            sx={{
              bgcolor: "primary.main",
              width: 28,
              height: 28,
            }}
          >
            <LocationOn fontSize="small" />
          </Avatar>
          <Typography variant="body2" fontWeight={500}>
            {params.value}
          </Typography>
        </Stack>
      ),
    },
    {
      field: "articleId",
      headerName: "Article ID",
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2">{params.value}</Typography>
      ),
    },
    {
      field: "publication",
      headerName: "Publication",
      flex: 2,
      renderCell: (params) => (
        <Typography variant="body2">{params.value}</Typography>
      ),
    },
    {
      field: "createdBy",
      headerName: "Created By",
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2">{params.value}</Typography>
      ),
    },
    {
      field: "articleCount",
      headerName: "Total Articles",
      flex: 1,
      renderCell: (params) => (
        <Chip label={params.value} color="primary" size="small" />
      ),
    },
  ];

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ width: "100%" }}>
        <LinearProgress />
      </Box>
    );
  }

  if (!cityData || cityData.length === 0) {
    return (
      <Card>
        <Card>
          <Box p={2}>
            <Typography variant="body2" color="text.secondary" align="center">
              No data found
            </Typography>
          </Box>
        </Card>
      </Card>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={1}>
      <Paper variant="outlined">
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            "& .MuiTab-root": {
              fontWeight: 600,
              fontSize: "0.95rem",
            },
          }}
        >
          <Tab label="Summary" icon={<ViewList />} iconPosition="start" />
          <Tab label="Data Grid" icon={<LocationOn />} iconPosition="start" />
          <Tab label="Charts" icon={<BarChart />} iconPosition="start" />
        </Tabs>
      </Paper>

      {activeTab === 0 && (
        <Box display="flex" flexDirection="column" gap={2}>
          {/* Search Box */}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <TextField
              fullWidth
              placeholder="Search cities..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1); // Reset to first page on search
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="action" />
                  </InputAdornment>
                ),
              }}
              size="small"
            />
            {searchQuery && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1, display: "block" }}
              >
                Showing {filteredCityData.length} result
                {filteredCityData.length !== 1 ? "s" : ""}
              </Typography>
            )}
          </Paper>

          {/* City Cards Grid */}
          {paginatedCityData.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4 }}>
              <Typography variant="body1" color="text.secondary" align="center">
                No cities found matching your search.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {paginatedCityData.map((city, index) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
                  <Card
                    variant="outlined"
                    sx={{
                      borderLeft: 4,
                      borderLeftColor: "primary.main",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        boxShadow: 4,
                        transform: "translateY(-2px)",
                      },
                    }}
                  >
                    <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar
                          sx={{
                            bgcolor: "primary.main",
                            width: 50,
                            height: 50,
                          }}
                        >
                          <LocationOn />
                        </Avatar>
                        <Box flex={1}>
                          <Typography variant="h6" fontWeight={600} noWrap>
                            {city.city}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {city.articleCount} article
                            {city.articleCount !== 1 ? "s" : ""}
                          </Typography>
                        </Box>
                      </Stack>
                      <Box mt={1.5}>
                        <Chip
                          label={city.articleCount}
                          color="primary"
                          sx={{ fontWeight: 600, fontSize: "0.9rem" }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={2}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                size="large"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </Box>
      )}

      {activeTab === 1 && (
        <Box sx={{ height: 600 }}>
          <BaseDataGrid
            rows={gridRows}
            columns={columns}
            density="compact"
            loading={loading}
            slots={{ toolbar: BaseToolbar }}
            initialState={{
              sorting: {
                sortModel: [{ field: "articleCount", sort: "desc" }],
              },
            }}
          />
        </Box>
      )}

      {activeTab === 2 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Box>
            <Chart
              options={{
                chart: {
                  type: "bar",
                  toolbar: { show: true },
                },
                plotOptions: {
                  bar: {
                    borderRadius: 6,
                    columnWidth: "50%",
                  },
                },
                dataLabels: {
                  enabled: true,
                  style: {
                    fontSize: "12px",
                    fontWeight: "bold",
                  },
                },
                xaxis: {
                  categories: chartData.map((item) => item.name),
                  labels: {
                    rotate: -45,
                    style: {
                      fontSize: "12px",
                    },
                  },
                },
                yaxis: {
                  title: {
                    text: "Articles",
                    style: {
                      fontSize: "14px",
                    },
                  },
                },
                colors: ["var(--primary)"],
                tooltip: {
                  y: {
                    formatter: (val) => `${val} articles`,
                  },
                },
                grid: {
                  strokeDashArray: 4,
                },
              }}
              series={[
                {
                  name: "Articles",
                  data: chartData.map((item) => item.articles),
                },
              ]}
              type="bar"
              height={500}
            />
          </Box>
        </Paper>
      )}
    </Box>
  );
};

CityWiseReportGrid.propTypes = {
  loading: PropTypes.bool.isRequired,
  reports: PropTypes.shape({
    result: PropTypes.arrayOf(
      PropTypes.shape({
        city: PropTypes.string,
        articleCount: PropTypes.number,
        articles: PropTypes.arrayOf(
          PropTypes.shape({
            id: PropTypes.number,
            publication: PropTypes.string,
            createdBy: PropTypes.string,
          })
        ),
      })
    ),
  }),
};

export default CityWiseReportGrid;
