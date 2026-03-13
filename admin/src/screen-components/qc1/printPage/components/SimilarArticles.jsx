/* eslint-disable react-hooks/exhaustive-deps */
import { EditAttributesOutlined } from "@mui/icons-material";
import {
  Box,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
} from "@mui/material";
import PropTypes from "prop-types";
import { GridCloseIcon } from "@mui/x-data-grid";
import { Fragment, useState } from "react";
import EditDialog from "../EditDialog";
import { useApiQuery } from "../../../../hooks/useApiQuery";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import {
  getSimilarArticles,
  ungroupSingleArticle,
} from "../../../../api/qc1/print/print";
import { snack } from "../../../../@core/providers/SnackProvider";
import BaseTable from "../../../../@core/MUI-Core/BaseTable";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";

const SimilarArticles = ({
  open,
  handleClose,
  deletePermission,
  setSelectionModal,
  params: mainRow,
  setParams,
}) => {
  const [openEditSimilarArticle, setOpenEditSimilarArticle] = useState(false);
  const [selectedSimilarArticle, setSelectedSimilarArticle] = useState({});

  // Fetch similar articles
  const {
    data: childArticles = [],
    isLoading: similarLoading,
    refetch,
  } = useApiQuery({
    key: ["similarArticles", mainRow?.main_id],
    apiFn: getSimilarArticles,
    params: { parentId: mainRow?.main_id },
    enabled: open && !!mainRow?.main_id,
  });

  // Delete mutation
  const { mutate: deleteArticle, isLoading: deleteLoading } = useApiMutation({
    mutationFn: ungroupSingleArticle,
    onSuccess: (response) => {
      if (response?.processStatus?.statusCode === 1) {
        snack.success(response.processStatus.message);
        refetch();
      } else {
        snack.error(response?.processStatus?.message || "Failed to ungroup");
      }
    },
    onError: () => {
      snack.error("Something went wrong");
    },
  });

  const handleDeleteSimilarArticle = (id) => {
    deleteArticle({
      parentId: mainRow?.main_id,
      childId: id,
    });
  };

  const handleOpenEditSimilarArticle = (row) => {
    const data = {
      id: 0,
      headline: row.headline,
      mainId: row.articleId,
      defaultLink: row.defaultLink || "",
      link: row.link || "",
      article_date: row.articleDate || "",
    };
    setSelectedSimilarArticle(data);
    setOpenEditSimilarArticle((pre) => !pre);
  };

  const handleCloseAll = () => {
    handleClose();
    setParams(null);
  };
  // Define columns for BaseTable
  const columns = [
    {
      id: "edit",
      label: "Edit",
      render: (_, row) => (
        <IconButton
          onClick={() => handleOpenEditSimilarArticle(row)}
          sx={{
            color: "primary.main",
          }}
        >
          <EditAttributesOutlined />
        </IconButton>
      ),
    },
    ...(deletePermission
      ? [
          {
            id: "action",
            label: "Action",
            render: (_, row) => (
              <IconButton
                onClick={() => handleDeleteSimilarArticle(row.articleId)}
                disabled={deleteLoading}
                sx={{
                  color: "error.main",
                }}
              >
                <GridCloseIcon />
              </IconButton>
            ),
          },
        ]
      : []),
    {
      id: "articleId",
      label: "ID",
      render: (value) => (
        <Chip
          label={value}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 600, fontSize: "0.7rem" }}
        />
      ),
    },
    {
      id: "headline",
      label: "Headline",
      render: (value) => (
        <Tooltip title={value} arrow placement="top">
          <Box
            sx={{
              maxWidth: 400,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontSize: "0.75rem",
            }}
          >
            {value}
          </Box>
        </Tooltip>
      ),
    },
    {
      id: "pageNumber",
      label: "Page",
      render: (value) => (
        <Chip
          label={value}
          size="small"
          color="secondary"
          sx={{ fontWeight: 500, fontSize: "0.7rem" }}
        />
      ),
    },
    {
      id: "city",
      label: "City",
      render: (value) => (
        <Chip
          label={value}
          size="small"
          variant="outlined"
          color="info"
          sx={{ fontSize: "0.7rem" }}
        />
      ),
    },
  ];

  return (
    <Fragment>
      <BaseSlideModal
        open={open}
        onClose={handleCloseAll}
        title={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            Similar Articles
            {childArticles.length > 0 && (
              <Chip
                label={childArticles.length}
                size="small"
                color="primary"
                sx={{ fontWeight: 600 }}
              />
            )}
          </Box>
        }
        showCloseIcon
      >
        {/* Parent Article Details */}
        {mainRow && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: "grey.50", borderRadius: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Chip
                label={mainRow.publication_name}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 600, fontSize: "0.75rem" }}
              />
              <Box
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  color: "text.secondary",
                }}
              >
                System ID: {mainRow.main_id}
              </Box>
              <Box
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  color: "text.secondary",
                }}
              >
                Date: {mainRow.article_date}
              </Box>
            </Box>
          </Box>
        )}

        {/* Loading Indicator */}
        {(similarLoading || deleteLoading) && (
          <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {/* Table */}
        <Box sx={{ mt: 2 }}>
          <BaseTable columns={columns} rows={childArticles} />
        </Box>
      </BaseSlideModal>
      <EditDialog
        open={openEditSimilarArticle}
        setOpen={setOpenEditSimilarArticle}
        row={selectedSimilarArticle}
        rowNumber={0}
        selectedItems={[]}
        isMultiple={false}
        setSelectedItems={() => {}}
        setSelectionModal={setSelectionModal}
      />
    </Fragment>
  );
};

SimilarArticles.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  deletePermission: PropTypes.bool.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  params: PropTypes.shape({
    main_id: PropTypes.number,
    publication_name: PropTypes.string,
    article_id: PropTypes.string,
    article_date: PropTypes.string,
    headline: PropTypes.string,
    head_summary: PropTypes.string,
    page_number: PropTypes.number,
    pdfSize: PropTypes.number,
    journalist: PropTypes.string,
    uploadTime: PropTypes.string,
    defaultLink: PropTypes.string,
    link: PropTypes.string,
    text: PropTypes.string,
    thumbnail: PropTypes.string,
    qcDone: PropTypes.bool,
    qc1on: PropTypes.string,
    qc1by: PropTypes.string,
    qcpartial_on: PropTypes.string,
    qcpartial_by: PropTypes.string,
    stitch_articles: PropTypes.any,
  }),
  setParams: PropTypes.func.isRequired,
};
export default SimilarArticles;
