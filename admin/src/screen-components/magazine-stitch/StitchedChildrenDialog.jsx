import PropTypes from "prop-types";
import { useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  Alert,
  CircularProgress,
  Chip,
  useTheme,
  Grid,
  Checkbox,
  Button,
} from "@mui/material";
import CallSplitIcon from "@mui/icons-material/CallSplit";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { useApiQuery } from "../../hooks/useApiQuery";
import {
  getStitchedArticles,
  unstitchArticles,
} from "../../api/magazineStitch/magazineStitch";
import { formatMediaDate } from "../../utils/formatMediaDate";
import { snack } from "../../@core/providers/SnackProvider";

const StitchedChildrenDialog = ({
  open,
  onClose,
  parentArticle,
  onUnstitchSuccess,
}) => {
  const theme = useTheme();
  const [selectedChildren, setSelectedChildren] = useState([]);
  const [isUnstitching, setIsUnstitching] = useState(false);

  // Fetch stitched children
  const { data, isLoading, isError, error } = useApiQuery({
    key: "stitchedArticles",
    apiFn: getStitchedArticles,
    params: parentArticle?.articleId,
    enabled: open && !!parentArticle?.articleId,
  });

  const childrenArticles = data?.responseData?.data?.result || [];

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString();
    } catch {
      return "—";
    }
  };

  const handleSelectChild = (articleId) => {
    setSelectedChildren((prev) =>
      prev.includes(articleId)
        ? prev.filter((id) => id !== articleId)
        : [...prev, articleId]
    );
  };

  const handleSelectAll = () => {
    if (selectedChildren.length === childrenArticles.length) {
      setSelectedChildren([]);
    } else {
      setSelectedChildren(childrenArticles.map((article) => article.articleId));
    }
  };

  const handleUnstitch = async () => {
    if (selectedChildren.length === 0) {
      snack.error("Please select at least one child article to unstitch");
      return;
    }

    setIsUnstitching(true);
    try {
      await unstitchArticles({
        parentId: parentArticle.articleId,
        childIds: selectedChildren.join(","),
        parentArticleDate: formatMediaDate(
          parentArticle.articleInfo?.articleDate,
          "print"
        ),
      });

      snack.success(
        `Successfully unstitched ${selectedChildren.length} article(s)`
      );
      setSelectedChildren([]);

      // Call the success callback to refresh parent data
      if (onUnstitchSuccess) {
        onUnstitchSuccess();
      }

      onClose();
    } catch (error) {
      console.error("Error unstitching articles:", error);
      snack.error(
        error?.response?.data?.message ||
          "Failed to unstitch articles. Please try again."
      );
    } finally {
      setIsUnstitching(false);
    }
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={onClose}
      size="lg"
      title="Stitched Articles - Parent & Children"
      showCloseIcon={true}
      extraHeaderContent={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Chip
            label={`${childrenArticles.length} Child${
              childrenArticles.length !== 1 ? "ren" : ""
            }`}
            size="small"
            color="secondary"
            variant="filled"
          />
          {childrenArticles.length > 0 && (
            <>
              <Chip
                label={`${selectedChildren.length} Selected`}
                size="small"
                color={selectedChildren.length > 0 ? "primary" : "default"}
                variant="outlined"
              />
              <Button
                size="small"
                variant="outlined"
                onClick={handleSelectAll}
                disabled={isUnstitching}
                sx={{ minWidth: "auto", px: 1 }}
              >
                {selectedChildren.length === childrenArticles.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
              <Button
                size="small"
                variant="contained"
                color="error"
                startIcon={<LinkOffIcon />}
                onClick={handleUnstitch}
                disabled={selectedChildren.length === 0 || isUnstitching}
                sx={{ minWidth: "auto" }}
              >
                {isUnstitching ? "Unstitching..." : "Unstitch"}
              </Button>
            </>
          )}
        </Box>
      }
    >
      <Box sx={{ mt: 2 }}>
        {/* Parent Article Section */}
        {parentArticle && (
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1.5,
              }}
            >
              <CallSplitIcon color="primary" sx={{ fontSize: 20 }} />
              <Typography variant="subtitle1" fontWeight={700} color="primary">
                Parent Article
              </Typography>
            </Box>

            <Card
              variant="outlined"
              sx={{
                display: "flex",
                p: 2,
                gap: 2,
                backgroundColor: theme.palette.primary.light + "15",
                borderColor: theme.palette.primary.main,
                borderWidth: 2,
              }}
            >
              <CardMedia
                component="img"
                image={parentArticle.imageUrl}
                alt={parentArticle.articleData?.headlines || "Article"}
                sx={{
                  width: 120,
                  height: 120,
                  objectFit: "contain",
                  backgroundColor: theme.palette.grey[100],
                  borderRadius: 1,
                }}
              />

              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{
                    mb: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                  }}
                >
                  {parentArticle.articleData?.headlines || "—"}
                </Typography>

                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  <Chip
                    label={`ID: ${parentArticle.articleId}`}
                    size="small"
                    color="primary"
                    variant="filled"
                  />
                  <Chip
                    label={parentArticle.publicationInfo?.name || "Unknown"}
                    size="small"
                    variant="outlined"
                  />
                  <Chip
                    label={`Page: ${
                      parentArticle.articleData?.pageNumber || "—"
                    }`}
                    size="small"
                    variant="outlined"
                  />
                  <Chip
                    label={formatDate(parentArticle.articleInfo?.articleDate)}
                    size="small"
                    variant="outlined"
                  />
                </Box>
              </Box>
            </Card>
          </Box>
        )}

        {/* Children Articles Section */}
        <Box>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
            Children Articles
          </Typography>

          {isLoading && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                py: 4,
              }}
            >
              <CircularProgress />
            </Box>
          )}

          {isError && (
            <Alert severity="error">
              {error?.message || "Failed to load stitched articles"}
              <br />
              <Typography variant="caption">
                Parent ID: {parentArticle?.articleId}
              </Typography>
            </Alert>
          )}

          {!isLoading && !isError && childrenArticles.length === 0 && (
            <Alert severity="info">
              No children articles found for this parent.
            </Alert>
          )}

          {!isLoading && !isError && childrenArticles.length > 0 && (
            <Grid container spacing={2}>
              {childrenArticles.map((article, index) => {
                const isSelected = selectedChildren.includes(article.articleId);
                return (
                  <Grid item xs={12} key={article.articleId || index}>
                    <Card
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        transition: "all 0.2s",
                        backgroundColor: isSelected
                          ? theme.palette.primary.light + "10"
                          : "transparent",
                        borderColor: isSelected
                          ? theme.palette.primary.main
                          : "default",
                        "&:hover": {
                          boxShadow: 2,
                          cursor: "pointer",
                        },
                      }}
                      onClick={() => handleSelectChild(article.articleId)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          gap: 2,
                          alignItems: "flex-start",
                        }}
                      >
                        <Checkbox
                          checked={isSelected}
                          onChange={() => handleSelectChild(article.articleId)}
                          disabled={isUnstitching}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Chip
                          label={index + 1}
                          size="small"
                          color="secondary"
                          sx={{ fontWeight: 700, minWidth: 32 }}
                        />

                        <Box sx={{ flex: 1 }}>
                          {/* Headline */}
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{
                              mb: 1,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                            }}
                          >
                            {article.headlines || "—"}
                          </Typography>

                          {/* Details Grid */}
                          <Box
                            sx={{
                              display: "grid",
                              gridTemplateColumns: "auto 1fr",
                              gap: 0.5,
                              fontSize: "0.75rem",
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                            >
                              Article ID:
                            </Typography>
                            <Typography
                              variant="caption"
                              color="primary.main"
                              fontWeight={600}
                            >
                              {article.articleId}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                            >
                              Publication:
                            </Typography>
                            <Typography variant="caption">
                              {article.publicationName || "—"}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                            >
                              Page:
                            </Typography>
                            <Typography variant="caption">
                              {article.pageNumber || "—"}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                            >
                              Date:
                            </Typography>
                            <Typography variant="caption">
                              {formatDate(article.articleDate)}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

StitchedChildrenDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  parentArticle: PropTypes.object,
  onUnstitchSuccess: PropTypes.func,
};

export default StitchedChildrenDialog;
