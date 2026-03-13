import { Box, Link } from "@mui/material";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useCallback } from "react";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { BULK_UPLOAD_COLORS, BACKGROUND_COLORS, TASK_STATUS_COLORS } from "../../../constants/colors";

// Create custom styles for row colors
const useStyles = makeStyles({
  DUP: {
    backgroundColor: `${BULK_UPLOAD_COLORS.yellow} !important`,
  },
  UP: {
    backgroundColor: `${BULK_UPLOAD_COLORS.lightBlue} !important`,
  },
  SE: {
    backgroundColor: `${BULK_UPLOAD_COLORS.lightOrange} !important`,
  },
  IC: {
    backgroundColor: `${BULK_UPLOAD_COLORS.lightRed} !important`,
  },
  US: {
    backgroundColor: `${BULK_UPLOAD_COLORS.lightGreen} !important`,
  },
  P: {
    backgroundColor: `${BACKGROUND_COLORS.white} !important`,
  },
  NU: {
    backgroundColor: `${TASK_STATUS_COLORS.rejected} !important`,
  },
  default: {
    backgroundColor: `${TASK_STATUS_COLORS.closed} !important`,
  },
});

const BulkTable = ({
  data,
  setSelectedRows,
  selectionModal,
  setSelectionModal,
}) => {
  const classes = useStyles();

  const columns = [
    {
      field: "date",
      headerName: "Date",
      width: 150,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
    {
      field: "company",
      headerName: "Company ID",
      width: 200,
      editable: true,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
    {
      field: "newCompanies",
      headerName: "Company Name",
      width: 200,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
    {
      field: "socialfeedid",
      headerName: "Social Feed ID",
      width: 140,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
    {
      field: "otherCompanies",
      headerName: "Other Companies",
      width: 220,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },

    {
      field: "status",
      headerName: "Status",
      width: 200,
      renderCell: (params) => {
        return (
          <Box
            sx={{
              color: "var(--foreground)",
              fontSize: "0.9em",
            }}
          >
            {params.row.status}
          </Box>
        );
      },
    },
    {
      field: "link",
      headerName: "Link",
      width: 400,
      renderCell: (params) => {
        return (
          <Link target="_blank" rel="noopener" href={params.row.link}>
            {params.row.link}
          </Link>
        );
      },
    },
    {
      field: "headline",
      headerName: "Headline",
      width: 200,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
    {
      field: "summary",
      headerName: "Summary",
      width: 250,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
    {
      field: "language",
      headerName: "Language",
      width: 100,
      renderCell: (params) => (
        <Box color={"var(--foreground)"} fontSize={"0.9em"}>
          {params.value}
        </Box>
      ),
    },
  ];

  const rowDataMap = data.reduce((map, item, index) => {
    map[index] = item;
    return map;
  }, {});

  const rows = data.map((item, index) => ({
    id: index,
    socialfeedid: item.SocialFeedId,
    date: item.Date,
    company: item.CompanyID,
    link: item.Link,
    status: item.status || "Pending Check",
    headline: item.Headline,
    summary: item.Summary,
    language: item.Language,
    statusFlag: item.statusFlag || "P",
    otherCompanies: Array.isArray(item.otherCompanies)
      ? item.otherCompanies.join(",")
      : "",
    newCompanies: Array.isArray(item.newCompanies)
      ? item.newCompanies.join(",")
      : "",
  }));

  const handleRowSelection = useCallback(
    (newSelectionModel) => {
      setSelectionModal(newSelectionModel);

      const selectedRowData = newSelectionModel.map((id) => rowDataMap[id]);
      setSelectedRows(selectedRowData);
    },
    [rowDataMap, setSelectionModal, setSelectedRows]
  );

  // Function to assign classes based on the statusFlag
  const getRowClassName = (params) => {
    return classes[params.row.statusFlag] || classes.default;
  };

  return (
    <Box sx={{ height: "70vh", width: "100%", mt: 0.5 }}>
      <BaseDataGrid
        rows={rows}
        columns={columns}
        checkboxSelection
        rowSelectionModel={selectionModal}
        onRowSelectionModelChange={handleRowSelection}
        slots={{ toolbar: BaseToolbar }}
        density="compact"
        getRowClassName={getRowClassName}
      />
    </Box>
  );
};

BulkTable.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object),
  setSelectedRows: PropTypes.func.isRequired,
  selectionModal: PropTypes.array,
  setSelectionModal: PropTypes.func,
};

export default BulkTable;
