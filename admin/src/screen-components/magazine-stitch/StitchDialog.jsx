import PropTypes from "prop-types";
import { useState } from "react";
import {
  Button,
  Box,
  Typography,
  Card,
  CardMedia,
  Radio,
  RadioGroup,
  FormControlLabel,
  Alert,
  CircularProgress,
  Chip,
  useTheme,
} from "@mui/material";
import MergeIcon from "@mui/icons-material/Merge";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { useApiMutation } from "../../hooks/useApiMutation";
import { stitchArticle } from "../../api/magazineStitch/magazineStitch";

const StitchDialog = ({ open, onClose, selectedArticles = [], onSuccess }) => {
  const theme = useTheme();
  const [parentId, setParentId] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // API mutation hook
  const { mutate: stitchMutation, isPending } = useApiMutation(stitchArticle, {
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        handleClose();
      }, 1500);
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Failed to stitch articles");
    },
  });

  // Handle parent selection
  const handleParentChange = (event) => {
    setParentId(Number(event.target.value));
    setError(null);
  };

  // Handle stitch operation
  const handleStitch = () => {
    if (!parentId) {
      setError("Please select a parent article");
      return;
    }

    const parentArticle = selectedArticles.find(
      (article) => article.articleId === parentId
    );
    const childArticles = selectedArticles.filter(
      (article) => article.articleId !== parentId
    );

    if (childArticles.length === 0) {
      setError("Need at least one child article to stitch");
      return;
    }

    const payload = {
      parentId: parentArticle.articleId,
      pageNumber: parentArticle.articleData?.pageNumber || 0,
      childIds: childArticles.map((article) => ({
        articleId: article.articleId,
        pageNumber: article.articleData?.pageNumber || 0,
      })),
    };

    setError(null);
    stitchMutation(payload);
  };

  // Handle close
  const handleClose = () => {
    setParentId(null);
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      size="lg"
      title="Stitch Articles"
      showCloseIcon={true}
      extraHeaderContent={
        <Chip
          label={`${selectedArticles.length} Selected`}
          size="small"
          color="primary"
          variant="outlined"
          sx={{ mr: 1 }}
        />
      }
    >
      <Box sx={{ mt: 2 }}>
        {success ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              py: 4,
            }}
          >
            <CheckCircleIcon
              sx={{ fontSize: 64, color: "success.main", mb: 2 }}
            />
            <Typography variant="h6" color="success.main">
              Articles stitched successfully!
            </Typography>
          </Box>
        ) : (
          <>
            <Alert severity="info" sx={{ mb: 2 }}>
              Select one article as the <strong>parent</strong>. All other
              selected articles will be stitched as children.
            </Alert>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <RadioGroup value={parentId} onChange={handleParentChange}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {selectedArticles.map((article) => {
                  const isParent = parentId === article.articleId;
                  return (
                    <Card
                      key={article.articleId}
                      variant="outlined"
                      sx={{
                        display: "flex",
                        p: 1.5,
                        gap: 2,
                        transition: "all 0.2s",
                        border: isParent
                          ? `2px solid ${theme.palette.primary.main}`
                          : undefined,
                        backgroundColor: isParent
                          ? theme.palette.primary.light + "10"
                          : theme.palette.background.paper,
                        "&:hover": {
                          boxShadow: 2,
                        },
                      }}
                    >
                      <FormControlLabel
                        value={article.articleId}
                        control={<Radio />}
                        label=""
                        sx={{ m: 0 }}
                      />

                      <CardMedia
                        component="img"
                        image={article.imageUrl}
                        alt={article.articleData?.headlines || "Article"}
                        sx={{
                          width: 100,
                          height: 100,
                          objectFit: "contain",
                          backgroundColor: theme.palette.grey[100],
                          borderRadius: 1,
                        }}
                      />

                      <Box sx={{ flex: 1 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={700}
                          sx={{
                            mb: 0.5,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                          }}
                        >
                          {article.articleData?.headlines || "—"}
                        </Typography>

                        <Box
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: 1,
                            mt: 1,
                          }}
                        >
                          <Chip
                            label={`ID: ${article.articleId}`}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                          <Chip
                            label={
                              article.publicationInfo?.name || "Unknown Pub"
                            }
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            label={`Pg: ${article.articleData?.pageNumber || "—"
                              }`}
                            size="small"
                            variant="outlined"
                          />
                          {isParent && (
                            <Chip label="PARENT" size="small" color="primary" />
                          )}
                        </Box>
                      </Box>
                    </Card>
                  );
                })}
              </Box>
            </RadioGroup>

            {selectedArticles.length < 2 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Please select at least 2 articles to stitch
              </Alert>
            )}
          </>
        )}

        {/* Action Buttons */}
        <Box
          sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 3 }}
        >
          <Button onClick={handleClose} variant="outlined" disabled={isPending}>
            {success ? "Close" : "Cancel"}
          </Button>
          {!success && (
            <Button
              onClick={handleStitch}
              variant="contained"
              startIcon={
                isPending ? <CircularProgress size={16} /> : <MergeIcon />
              }
              disabled={
                isPending || selectedArticles.length < 2 || !parentId || success
              }
            >
              {isPending ? "Stitching..." : "Stitch Articles"}
            </Button>
          )}
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

StitchDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  selectedArticles: PropTypes.array,
  onSuccess: PropTypes.func,
};

export default StitchDialog;
