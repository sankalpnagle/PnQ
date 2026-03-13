import ReactApexChart from "react-apexcharts";
import { Card, Typography, Box, Stack } from "@mui/material";
import { CURRENT_TOTAL_COLORS } from "../../constants/colors";

const CurrentTotal = () => {
  const series = [25, 35, 20, 20];
  const total = 100;

  const options = {
    chart: {
      type: "donut",
    },
    labels: ["QC1 Online", "QC1 Print", "QC2 Online", "QC2 Print"],
    colors: Object.values(CURRENT_TOTAL_COLORS),
    legend: { show: false },
    dataLabels: { enabled: false },
    tooltip: {
      y: {
        formatter: (val) => `${val.toLocaleString()} downloads`,
      },
    },
    plotOptions: {
      pie: {
        donut: {
          labels: {
            show: true,
            total: {
              show: true,
              label: "Total",
              formatter: () => total.toLocaleString(),
            },
          },
        },
      },
    },
  };

  return (
    <Card sx={{ p: 3 }}>
      <Typography variant="subtitle1" gutterBottom>
        Current QC Done
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        QC Done By {"Sidd S"}
      </Typography>
      <ReactApexChart
        options={options}
        series={series}
        type="donut"
        height={280}
      />
      <Box display="flex" justifyContent="space-between" mt={2} px={1}>
        {["QC1 Online", "QC1 Print", "QC2 Online", "QC2 Print"].map(
          (label, i) => (
            <Stack direction="row" alignItems="center" spacing={1} key={label}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: options.colors[i],
                }}
              />
              <Typography variant="caption">{label}</Typography>
            </Stack>
          )
        )}
      </Box>
    </Card>
  );
};

export default CurrentTotal;
