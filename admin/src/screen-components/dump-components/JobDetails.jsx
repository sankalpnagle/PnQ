import PropTypes from "prop-types";
import { Box, Chip, Link, Typography } from "@mui/material";
import { format } from "date-fns";
import { url_mongo } from "../../constants/baseUrl";
import BaseChip from "../../@core/MUI-Core/BaseChip";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import FileDownloadIcon from "@mui/icons-material/FileDownload";

const getStatusChipColor = (status) => {
  switch (status) {
    case "Completed":
      return "success";
    case "Failed":
      return "error";
    case "Processing":
      return "warning";
    case "In Progress":
      return "info";
    default:
      return "default";
  }
};

const JobDetails = ({ rows, loading }) => {
  const columns = [
    {
      field: "jobName",
      headerName: "Job Name",
      flex: 1.5,
      minWidth: 250,
      renderCell: (params) => (
        <Typography variant="body2">{params.row.jobName}</Typography>
      ),
    },
    {
      field: "jobDownloadTimes",
      headerName: "Downloads",
      flex: 0.7,
      minWidth: 120,
      renderCell: (params) =>
        params.row.jobDownloadTimes !== 0 ? (
          <Typography variant="body2">
            Downloaded ({params.row.jobDownloadTimes})
          </Typography>
        ) : (
          ""
        ),
    },
    {
      field: "jobDate",
      headerName: "Job Date",
      flex: 1,
      minWidth: 180,
      sortable: true,
      renderCell: (params) => (
        <Typography variant="body2">
          {format(new Date(params.row.jobDate), "yyyy-MM-dd hh:mm:ss")}
        </Typography>
      ),
    },
    {
      field: "jobStatus",
      headerName: "Job Status",
      flex: 0.8,
      minWidth: 140,
      sortable: true,
      renderCell: (params) => (
        <BaseChip
          label={params.row.jobStatus}
          color={getStatusChipColor(params.row.jobStatus)}
        />
      ),
    },
    {
      field: "jobFileLink",
      headerName: "Job Link",
      flex: 1,
      minWidth: 160,
      renderCell: (params) => {
        const row = params.row;
        if (row.jobStatus === "Completed") {
          return (
            <Link
              href={`${url_mongo}/downloadFile/${row.jobFileLink}?jobId=${row.jobId}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ fontStyle: "italic", textDecoration: "underline" }}
            >
              <Chip icon={<FileDownloadIcon />} label="Link" size="small" />
            </Link>
          );
        }
        return null;
      },
    },
  ];

  return (
    <Box sx={{ height: "85vh", width: "100%", mt: 1 }}>
      <BaseDataGrid
        rows={rows.map((row, index) => ({ ...row, id: index }))}
        columns={columns}
        slots={{ toolbar: BaseToolbar }}
        density="compact"
        loading={loading}
      />
    </Box>
  );
};

JobDetails.propTypes = {
  // URI: PropTypes.string.isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      jobName: PropTypes.string,
      jobStatus: PropTypes.oneOf([
        "Processing",
        "Failed",
        "Completed",
        "In Progress",
      ]).isRequired,
      jobFileLink: PropTypes.string.isRequired,
      jobDate: PropTypes.string.isRequired,
    })
  ).isRequired,
  loading: PropTypes.bool,
};

export default JobDetails;
