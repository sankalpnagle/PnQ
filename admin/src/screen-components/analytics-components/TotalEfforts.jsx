import PropTypes from "prop-types";
import { Box, Button, Tooltip } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { useMemo, useState } from "react";
import ViewToggleButton from "./ViewMode";
import Chart from "react-apexcharts";
import ListAltIcon from "@mui/icons-material/ListAlt";

const TotalEfforts = ({ gridDataLoading, getRowClassName, gridData = [] }) => {
  const [viewMode, setViewMode] = useState("table");
  const filteredData = gridData.map((day) => ({
    ...day,
    data: day.data.filter((slot) => slot.data.qc1 !== 0 || slot.data.qc2 !== 0),
  }));
  const columnGroupingModel = useMemo(() => {
    const uniqueSlots = filteredData.reduce((acc, item) => {
      item.data.forEach(({ slot }) => {
        if (!acc.includes(slot)) acc.push(slot);
      });
      return acc;
    }, []);

    return uniqueSlots.map((slot) => ({
      groupId: `slot_${slot.replace(/:/g, "-")}`,
      headerName: slot,
      children: [
        { field: `qc1_${slot}`, headerName: "QC1", width: 100 },
        { field: `qc2_${slot}`, headerName: "QC2", width: 100 },
      ],
    }));
  }, [filteredData]);

  const columns3 = useMemo(() => {
    const baseColumns = [{ field: "date", headerName: "Date", width: 150 }];
    const slotCols = columnGroupingModel.flatMap((group) => group.children);
    const totalColumn = {
      field: "total",
      headerName: "Grand Total",
      width: 150,
    };
    return [...baseColumns, ...slotCols, totalColumn];
  }, [columnGroupingModel]);

  const rows3 = useMemo(() => {
    return filteredData.map((item, index) => {
      const row = { id: index + 1, date: item.date };
      let total = 0;
      item.data.forEach(({ slot, data }) => {
        const qc1Key = `qc1_${slot}`;
        const qc2Key = `qc2_${slot}`;
        row[qc1Key] = data.qc1;
        row[qc2Key] = data.qc2;
        total += data.qc1 + data.qc2;
      });
      row.total = total;
      return row;
    });
  }, [filteredData]);

  const slotLabels = gridData[0]?.data.map((slot) => slot.slot);
  const series = [];

  gridData.forEach((day) => {
    const qc1Series = {
      name: `${day.date} - QC1`,
      data: day.data.map((d) => d.data.qc1),
    };

    const qc2Series = {
      name: `${day.date} - QC2`,
      data: day.data.map((d) => d.data.qc2),
    };

    series.push(qc1Series, qc2Series);
  });

  const options = {
    chart: {
      type: "line",
      height: 350,
      zoom: { enabled: false },
      //   stacked:true
    },
    stroke: {
      curve: "smooth",
    },
    xaxis: {
      categories: slotLabels,
      title: { text: "Time Slots" },
      tickAmount: 10,
    },
    yaxis: {
      title: { text: "QC Values" },
      min: 0,
    },
    tooltip: {
      shared: true,
      intersect: false,
    },
    legend: {
      position: "top",
      horizontalAlign: "center",
    },
  };

  return (
    <>
      <Box py={0.5} display={"flex"} gap={1} alignItems="center">
        <ViewToggleButton viewMode={viewMode} setViewMode={setViewMode} />
        {viewMode !== "table" && (
          <Tooltip
            title={
              <Box
                sx={{
                  borderRadius: 2,
                  minWidth: 200,
                }}
              >
                {rows3.map((row) => (
                  <Box
                    key={row.id}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      backgroundColor: "primary.main",
                      "&:last-child": { borderBottom: "none" },
                      p: 1,
                    }}
                  >
                    <Box sx={{ fontWeight: 500 }}>{row.date}</Box>
                    <Box sx={{ fontWeight: 600 }}>{row.total}</Box>
                  </Box>
                ))}
              </Box>
            }
            placement="bottom-start"
            arrow
          >
            <Button size="small" variant="outlined" startIcon={<ListAltIcon />}>
              Grand Total
            </Button>
          </Tooltip>
        )}
      </Box>
      <Box sx={{ height: "70vh" }}>
        {viewMode === "table" ? (
          <DataGrid
            rows={rows3}
            columns={columns3}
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
            columnGroupingModel={columnGroupingModel}
            getRowClassName={getRowClassName}
          />
        ) : (
          <Chart options={options} series={series} type="line" height={400} />
        )}
      </Box>
    </>
  );
};

TotalEfforts.propTypes = {
  gridDataLoading: PropTypes.bool.isRequired,
  getRowClassName: PropTypes.func.isRequired,
  gridData: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      data: PropTypes.arrayOf(
        PropTypes.shape({
          slot: PropTypes.string.isRequired,
          data: PropTypes.shape({
            qc1: PropTypes.number.isRequired,
            qc2: PropTypes.number.isRequired,
          }).isRequired,
        })
      ).isRequired,
    })
  ),
};
export default TotalEfforts;
