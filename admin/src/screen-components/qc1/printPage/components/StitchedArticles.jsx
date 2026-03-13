import { IconButton, Box, Chip } from "@mui/material";
import { Fragment, useState } from "react";
import PropTypes from "prop-types";
import ArticleView from "../ArticleView";
import { format } from "date-fns";
import VisibilityIcon from "@mui/icons-material/Visibility";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import BaseTable from "../../../../@core/MUI-Core/BaseTable";
import { useApiQuery } from "../../../../hooks/useApiQuery";
import { getStitchedArticles } from "../../../../api/qc1/print/print";
import LinearIndeterminate from "../../../../@core/LinearProgressBar";

const StitchedArticles = ({ open, setOpen, params, setParams }) => {
  const [openArticleView, setOpenArticleView] = useState(false);
  const [idForView, setIdForView] = useState(null);

  const { data: stitchedArticles = [], isLoading } = useApiQuery({
    key: ["stitchedArticles", params?.main_id],
    apiFn: getStitchedArticles,
    params: { articleId: params?.main_id },
    enabled: open && !!params?.main_id,
  });

  const handleOpenArticleView = (id) => {
    setIdForView(id);
    setOpenArticleView(true);
  };

  const handleCloseAll = () => {
    setOpen(false);
    setParams(null);
  };

  const handleCloseArticleView = () => {
    setOpenArticleView(false);
  };

  const columns = [
    {
      id: "view",
      label: "View",
      render: (value, row) => (
        <IconButton
          size="small"
          color="primary"
          onClick={() => handleOpenArticleView(row.link)}
        >
          <VisibilityIcon fontSize="small" />
        </IconButton>
      ),
    },
    {
      id: "articleId",
      label: "Article ID",
      render: (value) => (
        <Chip
          label={value}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      ),
    },
    {
      id: "articleDate",
      label: "Date",
      render: (value) => (
        <Box fontWeight={600} fontSize="0.85rem">
          {format(new Date(value), "dd MMM yyyy")}
        </Box>
      ),
    },
    {
      id: "publicationName",
      label: "Publication",
      render: (value) => (
        <Box fontWeight={700} color="text.primary">
          {value}
        </Box>
      ),
    },
    {
      id: "headlines",
      label: "Headline",
      render: (value) => (
        <Box fontSize="0.85rem" color="text.secondary">
          {value}
        </Box>
      ),
    },
    {
      id: "pageNumber",
      label: "Page",
      render: (value) => (
        <Chip
          label={value}
          size="small"
          color="info"
          sx={{ fontWeight: 700 }}
        />
      ),
    },
  ];

  return (
    <Fragment>
      <BaseSlideModal
        open={open}
        onClose={handleCloseAll}
        title="Stitched Articles"
        showCloseIcon
      >
        {isLoading && <LinearIndeterminate />}
        <Box sx={{ mt: 2 }}>
          <BaseTable columns={columns} rows={stitchedArticles} />
        </Box>
      </BaseSlideModal>
      <ArticleView
        open={openArticleView}
        setOpen={setOpenArticleView}
        handleClose={handleCloseArticleView}
        id={idForView}
      />
    </Fragment>
  );
};

StitchedArticles.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  params: PropTypes.shape({
    main_id: PropTypes.string,
  }),
  setParams: PropTypes.func.isRequired,
};
export default StitchedArticles;
