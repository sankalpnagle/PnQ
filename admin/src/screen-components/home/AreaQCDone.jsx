import ReactApexChart from "react-apexcharts";
import { Card, Typography, Stack, Box, Select, MenuItem } from "@mui/material";
import { QC_STATUS_COLORS } from "../../constants/colors";

const AreaQCChart = () => {
  const options = {
    chart: {
      type: "bar",
      stacked: true,
      toolbar: { show: false },
    },
    colors: [QC_STATUS_COLORS.qc1Online, QC_STATUS_COLORS.qc1Print, QC_STATUS_COLORS.qc2Online],
    xaxis: {
      categories: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      labels: {
        style: {
          fontSize: "12px",
        },
      },
    },
    legend: { show: false },
    dataLabels: { enabled: false },
    tooltip: {
      shared: true,
      intersect: false,
    },
    grid: {
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        columnWidth: "40%",
        borderRadius: 4,
      },
    },
  };

  const series = [
    {
      name: "QC1 Online",
      data: [6, 10, 9, 7, 15, 14, 13, 12, 6, 10, 5, 8],
    },
    {
      name: "QC1 Print",
      data: [5, 20, 12, 10, 25, 18, 20, 17, 5, 18, 8, 14],
    },
    {
      name: "QC2 Online",
      data: [4, 25, 20, 10, 20, 22, 25, 20, 9, 20, 12, 15],
    },
    {
      name: "QC2 Print",
      data: [4, 25, 20, 10, 20, 22, 25, 20, 9, 20, 12, 15],
    },
  ];

  return (
    <Card sx={{ p: 3 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <Box>
          <Typography variant="subtitle1">Area QC Done</Typography>
          <Typography variant="body2" color="text.secondary">
            (+43%) than last Day
          </Typography>
        </Box>
        <Select size="small" defaultValue="one" variant="outlined">
          <MenuItem value="one">Today</MenuItem>
          <MenuItem value="two">Yesterday</MenuItem>
          <MenuItem value="seven">Week</MenuItem>
        </Select>
      </Stack>

      <Stack direction="row" spacing={3} mb={2}>
        {[
          { label: "QC1 Online", color: QC_STATUS_COLORS.qc1Online, count: "25" },
          { label: "QC1 Print", color: QC_STATUS_COLORS.qc1Print, count: "25" },
          { label: "QC2 Online", color: QC_STATUS_COLORS.qc2Online, count: "35" },
          { label: "QC2 Print ", color: QC_STATUS_COLORS.qc2Print, count: "15" },
        ].map((item) => (
          <Stack key={item.label} spacing={0.5}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: item.color,
                }}
              />
              <Typography variant="caption">{item.label}</Typography>
            </Stack>
            <Typography variant="body2" fontWeight={500}>
              {item.count}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <ReactApexChart
        options={options}
        series={series}
        type="bar"
        height={280}
      />
    </Card>
  );
};

export default AreaQCChart;
