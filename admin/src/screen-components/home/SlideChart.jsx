import ReactApexChart from "react-apexcharts";

const ChartGreen = ({ color, data = [] }) => {
  const series = [
    {
      data: data,
    },
  ];

  const options = {
    chart: {
      type: "bar",
      height: 40,
      sparkline: { enabled: true },
    },
    plotOptions: {
      bar: {
        columnWidth: "60%",
        borderRadius: 4,
      },
    },
    colors: [color],
    tooltip: {
      enabled: false,
    },
  };

  return (
    <ReactApexChart
      options={options}
      series={series}
      type="bar"
      height={40}
      width="100%"
    />
  );
};

export default ChartGreen;
