import PropTypes from "prop-types";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { Box, IconButton, Typography } from "@mui/material";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";
import BaseChip from "../../@core/MUI-Core/BaseChip";

const MainTable = ({ tableData = [], activeTab, tableRowClick }) => {
  const idKey = activeTab ? "articleId" : "socialFeedId";

  const rows = tableData.map((row, index) => ({
    id: index,
    publication: row.publicationInfo.name,
    date: row?.feedData?.feedDate || row?.articleInfo?.articleDate,
    [idKey]: row?.socialFeedId || row?.articleId,
    headline: row?.feedData?.headlineSnippet || row?.articleData?.headlines,
    articleType: row?.articleType,
    link: row?.feedInfo?.link || row?.uploadInfo?.uploadId,
  }));

  const handleViewOpen = async (id) => {
    try {
      const response = await axiosInstance.get(`/encryptId/?articleId=${id}`);
      if (response.data.responseData.statusCode === 1) {
        const link = response.data.responseData.data.result;
        window.open(`/articleView/download-file/${link}`, "_blank");
      }
    } catch (error) {
      toast.error("Error while opening the link.");
    }
  };

  const columns = [
    {
      field: "edit",
      headerName: "Edit",
      width: 80,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          size="small"
          onClick={() => tableRowClick(params.row)}
          color="primary"
        >
          <EditNoteIcon />
        </IconButton>
      ),
    },
    {
      field: "publication",
      headerName: "Publication",
      width: 200,
      renderCell: (params) => (
        <Typography sx={{ fontWeight: "bold", fontSize: "0.9em" }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "date",
      headerName: "Date",
      width: 150,
      renderCell: (params) => (
        <Typography fontSize="0.9em">
          {params.value?.replace("T", " ")}
        </Typography>
      ),
    },
    {
      field: idKey,
      headerName: "ID",
      width: 120,
    },
    {
      field: "headline",
      headerName: "Headline",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "articleType",
      headerName: "Type",
      width: 100,
      renderCell: (params) => <BaseChip label={params.value} />,
    },
    {
      field: "link",
      headerName: "Link",
      flex: 1,
      minWidth: 300,
      sortable: false,
      renderCell: (params) =>
        !activeTab ? (
          <a href={params.value} target="_blank" rel="noopener noreferrer">
            {params.value}
          </a>
        ) : (
          <Typography
            component="button"
            onClick={() => handleViewOpen(params.row.socialFeedId)}
          >
            {params.value}
          </Typography>
        ),
    },
  ];

  return (
    <Box sx={{ width: "100%", height: "80vh" }}>
      <BaseDataGrid
        rows={rows}
        columns={columns}
        density="compact"
        slots={{ toolbar: BaseToolbar }}
      />
    </Box>
  );
};

MainTable.propTypes = {
  tableData: PropTypes.arrayOf(PropTypes.object),
  activeTab: PropTypes.bool.isRequired,
  tableRowClick: PropTypes.func.isRequired,
};

export default MainTable;
