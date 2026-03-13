import {
  Box,
  CircularProgress,
  ClickAwayListener,
  IconButton,
  Paper,
  Popper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import AttachmentIcon from "@mui/icons-material/Attachment";
import PropTypes from "prop-types";
import { useState } from "react";
import { Link } from "react-router-dom";
import { saveTableSettings } from "../../../constants/saveTableSetting";
import useUserSettings from "../../../hooks/useUserSettings";
import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const iconCellStyle = {
  display: "flex",
  justifyContent: "left",
  alignItems: "center",
  height: "100%",
};

const GridTable = ({
  tableData,
  tableLoading,
  selectionModal,
  setSelectionModal,
  setSelectedItems,
}) => {
  const userColumnSettings = useUserSettings("printSimilarArticles", "Main");

  // * similar articles popper
  const [anchorEls, setAnchorEls] = useState({});
  const [similarLoading, setSimilarLoading] = useState(false);
  const [childArticles, setChildArticles] = useState([]);

  const handleSimilarClick = async (event, params) => {
    const socialFeedId = params.row.id;
    const index = params.id;
    setAnchorEls((prev) => ({
      ...prev,
      [index]: prev[index] ? null : event.currentTarget,
    }));
    setSimilarLoading(false);
    try {
      setSimilarLoading(true);
      const main_url = `/printOnlineSimilar/similarArticlesAndSocialFeeds?articleId=${socialFeedId}`;

      const response = await axiosInstance.get(main_url);
      if (response.data.responseData.statusCode === 1) {
        setChildArticles(response.data.responseData.data || []);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setSimilarLoading(false);
    }
  };

  const handleClickAway = (index) => {
    setAnchorEls(null);
    setAnchorEls((prev) => ({
      ...prev,
      [index]: null,
    }));
    setSimilarLoading(false);
  };

  const handleSelectionChange = (ids) => {
    const selectedItem = ids.map((id) =>
      tableData.find((item) => item._id === id)
    );
    setSelectedItems(selectedItem);
    setSelectionModal(ids);
  };
  const [loading, setLoading] = useState(false);
  const handleViewOpen = async (id) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/encryptId/?articleId=${id}`);
      if (response.data.responseData.statusCode === 1) {
        const link = response.data.responseData.data.result;
        window.open(`/articleView/download-file/${link}`, "_blank");
      }
    } catch (error) {
      toast.error("Error while opening the link.");
    } finally {
      setLoading(false);
    }
  };
  const columns = [
    {
      field: "action",
      headerName: "Action",
      width: userColumnSettings?.action || 50,
      renderCell: (params) => (
        <div style={iconCellStyle}>
          {params.row.similarArticles === "Yes" && (
            <>
              <Tooltip title="View similar articles">
                <IconButton
                  onClick={(event) => handleSimilarClick(event, params)}
                  aria-describedby={params.id}
                  size="small"
                >
                  <AttachmentIcon className="text-primary" />
                </IconButton>
              </Tooltip>
              <ClickAwayListener onClickAway={() => handleClickAway(params.id)}>
                <Popper
                  id={params.id}
                  open={Boolean(anchorEls[params.id])}
                  anchorEl={anchorEls[params.id]}
                  popperOptions={{
                    placement: "right-end",
                    strategy: "absolute",
                  }}
                >
                  <Box
                    sx={{
                      p: 1,
                      bgcolor: "background.paper",
                      // height: 400,
                      maxWidth: 700,
                      maxHeight: 400,
                      overflow: "scroll",
                    }}
                  >
                    <TableContainer component={Paper}>
                      <Table aria-label="simple table">
                        <TableHead>
                          <TableRow className="bg-primary">
                            <TableCell sx={{ color: BACKGROUND_COLORS.white }}>
                              Publication
                            </TableCell>
                            <TableCell sx={{ color: BACKGROUND_COLORS.white }}>
                              Headline
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {similarLoading ? (
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "center",
                              }}
                            >
                              <CircularProgress />
                            </Box>
                          ) : (
                            <>
                              {" "}
                              {childArticles.length ? (
                                childArticles.map((row, index) => (
                                  <TableRow key={index}>
                                    <TableCell>{row.publicationName}</TableCell>
                                    <TableCell>{row.headline}</TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableCell>No Data found</TableCell>
                              )}
                            </>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                </Popper>
              </ClickAwayListener>
            </>
          )}
        </div>
      ),
    },
    {
      field: "headline",
      headerName: "Headline",
      width: userColumnSettings?.headline || 300,
    },
    {
      field: "summary",
      headerName: "Summary",
      width: userColumnSettings?.summary || 400,
    },
    {
      field: "journalist",
      headerName: "Journalist",
      width: userColumnSettings?.journalist || 150,
    },
    {
      field: "url",
      headerName: "URL",
      width: 150,
      renderCell: (params) =>
        params.row.articleType === "print" ? (
          <Typography
            component={"button"}
            onClick={() => handleViewOpen(params.id)}
            fontSize={"1em"}
            sx={{ textDecoration: "underline" }}
          >
            link
          </Typography>
        ) : (
          <Link className="underline" to={params.row.url} target="_blank">
            link
          </Link>
        ),
    },
    { field: "publication", headerName: "Publication", width: 150 },
    {
      field: "articleDate",
      headerName: "Article Date",
      width: 150,
    },
    {
      field: "uploadDate",
      headerName: "Upload Date",
      width: 150,
    },
  ];
  const rows = tableData.map((item) => ({
    id: item._id,
    headline: item.headline,
    summary: item.summary,
    journalist: item.author,
    url: item.link,
    publication: item.publicationName,
    articleDate: item.articleDate,
    uploadDate: item.uploadDate,
    similarArticles: item.similarArticles ? "Yes" : "No",
    articleType: item.articleType,
  }));

  const handleColumnResize = (params) => {
    let field = params.colDef.field;
    let width = params.width;
    saveTableSettings("printSimilarArticles", "Main", field, width);
  };

  return (
    <Box sx={{ height: "95vh", width: "100%", mt: 1 }}>
      <BaseDataGrid
        rows={rows}
        columns={columns}
        slots={{ toolbar: BaseToolbar }}
        slotProps={{
          toolbar: {
            showQuickFilter: true,
          },
        }}
        rowSelectionModel={selectionModal}
        onRowSelectionModelChange={(ids) => {
          setSelectionModal(ids);
          handleSelectionChange(ids);
        }}
        onColumnResize={handleColumnResize}
        loading={tableLoading}
        getRowHeight={() => "auto"}
        checkboxSelection
      />
    </Box>
  );
};

GridTable.propTypes = {
  tableData: PropTypes.arrayOf(
    PropTypes.shape({
      articleId: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
      headline: PropTypes.string,
      summary: PropTypes.string,
      author: PropTypes.string,
      url: PropTypes.string,
      publication: PropTypes.string,
      articleDate: PropTypes.string.isRequired,
      uploadDate: PropTypes.string.isRequired,
      similarArticles: PropTypes.bool,
      articleType: PropTypes.string,
    })
  ).isRequired,
  tableLoading: PropTypes.bool.isRequired,
  selectionModal: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.number, PropTypes.string])
  ).isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
};

export default GridTable;
