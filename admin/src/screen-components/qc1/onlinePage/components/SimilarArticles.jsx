import { Close, EditAttributesOutlined } from "@mui/icons-material";
import {
  Box,
  CircularProgress,
  IconButton,
  Modal,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Fragment, useEffect, useState } from "react";
import LinearIndeterminate from "../../../../@core/LinearProgressBar";
import { GridCloseIcon } from "@mui/x-data-grid";
import axiosInstance from "../../../../../axiosConfig";
import toast from "react-hot-toast";
import EditDialog from "../edit-dialog/EditDialog";
import PropTypes from "prop-types";
import { BACKGROUND_COLORS, TASK_STATUS_COLORS } from "../../../../constants/colors";

const SimilarArticles = ({
  deletePermission,
  open,
  setOpen,
  params,
  setParams,
}) => {
  const [loadings, setLoadings] = useState({
    similarLoading: false,
    deleteLoading: false,
  });
  const [childArticles, setChildArticles] = useState([]);
  const [openEditSimilarArticle, setOpenEditSimilarArticle] = useState(false);
  const [selectedIdForSocialFeed, setSelectedIdForSocialFeed] = useState(null);
  const [selectedSimilarArticle, setSelectedSimilarArticle] = useState([]);

  const handleSimilarClick = async () => {
    const socialFeedId = params?.socialFeedId;

    setLoadings((prev) => ({ ...prev, similarLoading: true }));
    try {
      const response = await axiosInstance.get(
        `similarSocialFeeds?socialFeedId=${socialFeedId}`
      );
      if (response.data.responseData.statusCode === 1) {
        setChildArticles(response.data.responseData.data || []);
      }
    } catch (error) {
      console.log(error.message);
    } finally {
      setLoadings((prev) => ({ ...prev, similarLoading: false }));
    }
  };
  useEffect(() => {
    if (open && params) {
      handleSimilarClick();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, params]);

  const handleDeleteSimilarArticle = async (id) => {
    try {
      setSelectedIdForSocialFeed(id);
      setLoadings((prev) => ({ ...prev, deleteLoading: true }));
      const deleteParams = {
        parentId: params?.socialFeedId,
        childId: id,
      };
      const response = await axiosInstance.delete(`/ungroupSingleSocialFeed`, {
        params: deleteParams,
      });
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        const updatedChildArticles = childArticles.filter(
          (article) => article.socialFeedId !== id
        );
        setChildArticles(updatedChildArticles);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setSelectedIdForSocialFeed(null);
      setLoadings((prev) => ({ ...prev, deleteLoading: false }));
    }
  };

  const handleOpenEditSimilarArticle = (row) => {
    const data = {
      id: 0,
      headline: row.headline,
      socialFeedId: row.socialFeedId,
      url: row.link,
    };
    setSelectedSimilarArticle([data]);
    setOpenEditSimilarArticle((prev) => !prev);
  };

  const handleCloseAll = () => {
    setOpen(false);
    setChildArticles([]);
    setSelectedSimilarArticle([]);
    setParams(null);
  };

  return (
    <Fragment>
      <Modal open={open} onClose={handleCloseAll}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "85vw",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 1,
            height: "45vh",
            overflowY: "scroll",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h2" fontSize={"1em"}>
              Similar Articles
            </Typography>
            <IconButton onClick={handleCloseAll}>
              <Close />
            </IconButton>
          </Box>
          {(loadings.similarLoading || loadings.deleteLoading) && (
            <LinearIndeterminate />
          )}
          <Box
            sx={{
              p: 1,
              bgcolor: "background.paper",
              maxHeight: 400,
              overflow: "scroll",
            }}
          >
            <TableContainer>
              <Table
                sx={{
                  color: BACKGROUND_COLORS.white,
                }}
                className="border"
                aria-label="simple table"
              >
                <TableHead className="bg-primary">
                  <TableRow>
                    <TableCell sx={{ color: BACKGROUND_COLORS.white }}>Edit</TableCell>
                    {!!deletePermission && (
                      <TableCell sx={{ color: BACKGROUND_COLORS.white }}>Action</TableCell>
                    )}
                    <TableCell sx={{ color: BACKGROUND_COLORS.white }}>ID</TableCell>
                    <TableCell sx={{ color: BACKGROUND_COLORS.white }}>Publication</TableCell>
                    <TableCell sx={{ color: BACKGROUND_COLORS.white }}>Headline</TableCell>
                    <TableCell sx={{ color: BACKGROUND_COLORS.white }}>City</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {childArticles.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <IconButton
                          onClick={() => handleOpenEditSimilarArticle(row)}
                        >
                          <EditAttributesOutlined className="text-primary" />
                        </IconButton>
                      </TableCell>
                      {!!deletePermission && (
                        <TableCell>
                          <IconButton
                            sx={{ color: TASK_STATUS_COLORS.rejected }}
                            onClick={() =>
                              handleDeleteSimilarArticle(row.socialFeedId)
                            }
                            disabled={
                              selectedIdForSocialFeed === row.socialFeedId
                            }
                          >
                            {selectedIdForSocialFeed === row.socialFeedId ? (
                              <CircularProgress size={"1em"} />
                            ) : (
                              <GridCloseIcon />
                            )}
                          </IconButton>
                        </TableCell>
                      )}
                      <TableCell>{row.socialFeedId}</TableCell>
                      <TableCell>{row.publicationName}</TableCell>
                      <TableCell>
                        {row.headline.substring(0, 30) + "..."}
                      </TableCell>
                      <TableCell>{row.city}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      </Modal>

      <EditDialog
        open={openEditSimilarArticle}
        setOpen={setOpenEditSimilarArticle}
        rowData={selectedSimilarArticle}
        rowNumber={0}
        setRowNumber={() => {}}
        isSimilar
        isFiltered
      />
    </Fragment>
  );
};

SimilarArticles.propTypes = {
  deletePermission: PropTypes.bool.isRequired,
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  params: PropTypes.shape({
    socialFeedId: PropTypes.string,
  }),
  setParams: PropTypes.func.isRequired,
};
export default SimilarArticles;
