import PropTypes from "prop-types";
import { format } from "date-fns";
import { IconButton } from "@mui/material";
import { useState } from "react";
import toast from "react-hot-toast";
import LaunchIcon from "@mui/icons-material/Launch";
import axiosInstance from "../../../axiosConfig";
import { Box } from "@mui/system";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";

const ArticlesTable = ({ loading, gridData, error, setSelectedRows }) => {
  const [selectionModel, setSelectionModel] = useState([]);
  const [linkLoading, setLinkLoading] = useState(false);

  const handleSelection = (newSelection) => {
    setSelectionModel(newSelection);
    const selectedData = newSelection.map((id) =>
      rows.find((row) => row.id === id)
    );
    setSelectedRows(selectedData);
  };
  const handleViewOpen = async (id) => {
    try {
      setLinkLoading(true);
      const response = await axiosInstance.get(`/encryptId?articleId=${id}`);
      if (response.data.responseData.statusCode === 1) {
        const link = response.data.responseData.data.result;
        window.open(`/articleView/download-file/${link}`, "_blank");
      }
    } catch (error) {
      toast.error("Error while opening the link.");
    } finally {
      setLinkLoading(false);
    }
  };
  const columns = [
    {
      field: "articleId",
      headerName: "ID",
      width: 150,
      renderCell: (params) => (
        <Box className="flex-box">
          {params.row.articleId}
          <IconButton
            onClick={() => handleViewOpen(params.row.articleId)}
            disabled={linkLoading}
            color="primary"
            size="small"
          >
            <LaunchIcon fontSize="0.9em" />
          </IconButton>
        </Box>
      ),
    },
    { field: "date", headerName: "Date", width: 150 },
    { field: "publication", headerName: "Publication", width: 200 },
    { field: "headline", headerName: "Headline", width: 300 },
    { field: "page", headerName: "Page", width: 100 },
    { field: "subject", headerName: "Subject", width: 200 },
  ];

  const rows = gridData.map((i) => ({
    id: i.articleId,
    articleId: i.articleId,
    date: format(i.articleInfo.articleDate, "dd-MM-yyyy"),
    publication: i.publicationInfo.name,
    headline: i.articleData.headlines,
    page: i.articleData.pageNumber,
    subject: i.reportingSubject,
  }));

  return (
    <Box style={{ height: "80vh", width: "100%" }}>
      <BaseDataGrid
        rows={rows}
        columns={columns}
        checkboxSelection
        rowSelectionModel={selectionModel}
        onRowSelectionModelChange={(newSelection) =>
          handleSelection(newSelection)
        }
        density="compact"
        loading={loading}
        slots={{ toolbar: BaseToolbar }}
      />
    </Box>
  );
};

ArticlesTable.propTypes = {
  loading: PropTypes.bool.isRequired,
  gridData: PropTypes.arrayOf(
    PropTypes.shape({
      articleId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      uploadId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      articleDate: PropTypes.string.isRequired,
      publicationName: PropTypes.string.isRequired,
      headlines: PropTypes.string.isRequired,
      pageNumber: PropTypes.number.isRequired,
      reportingSubject: PropTypes.string.isRequired,
    })
  ).isRequired,
  error: PropTypes.string,
  setSelectedRows: PropTypes.string,
};

export default ArticlesTable;
