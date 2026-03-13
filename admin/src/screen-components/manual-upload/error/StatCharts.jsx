import { Box, Card, CardContent, Typography } from "@mui/material";
import PropTypes from "prop-types";
import Chart from "react-apexcharts";
import { CHART_COLORS } from "../../../constants/colors";

const StatCharts = ({ statsData = [] }) => {
  const sortedStatsData = [...statsData]
    .sort((a, b) => b.articles - a.articles)
    .slice(0, 10); // ✅ Only take top 10

  const maxY =
    Math.ceil(Math.max(...sortedStatsData.map((item) => item.articles)) / 50) *
    50;

  const chartOptions = {
    chart: {
      type: "bar",
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        horizontal: false,
        columnWidth: "50%",
        distributed: true,
      },
    },
    dataLabels: {
      enabled: true,
      style: {
        fontSize: "14px",
        fontWeight: "bold",
      },
    },
    xaxis: {
      categories: sortedStatsData.map((item) => item.publication),
      labels: {
        rotate: -45,
        style: {
          fontSize: "14px",
        },
      },
    },
    yaxis: {
      min: 0,
      max: maxY,
      tickAmount: maxY / 50,
      title: {
        text: "Articles",
        style: {
          fontSize: "14px",
        },
      },
    },
    colors: CHART_COLORS,
    tooltip: {
      y: {
        formatter: (val) => `${val} articles`,
      },
    },
  };

  const chartSeries = [
    {
      name: "Articles",
      data: sortedStatsData.map((item) => item.articles),
    },
  ];

  return (
    <Box p={2}>
      <Card elevation={3}>
        <CardContent>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6" gutterBottom>
              Articles by Publication
            </Typography>
            <Typography variant="h6" gutterBottom>
              Top 10 publications
            </Typography>
          </Box>
          <Box sx={{ overflowX: "auto" }}>
            <Box
              sx={{ width: `${statsData.length * 10}px`, minWidth: "650px" }}
            >
              <Chart
                options={chartOptions}
                series={chartSeries}
                type="bar"
                height={400}
              />
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
StatCharts.propTypes = {
  statsData: PropTypes.array,
};
export default StatCharts;
