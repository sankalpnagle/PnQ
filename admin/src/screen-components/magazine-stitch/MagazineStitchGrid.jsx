import PropTypes from "prop-types";
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Typography,
  TextField,
  Checkbox,
  Pagination,
  Card,
  CardContent,
  CardMedia,
  Grid,
  useTheme,
  Button,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress,
} from "@mui/material";
import MergeIcon from "@mui/icons-material/Merge";
import CallSplitIcon from "@mui/icons-material/CallSplit";
import DownloadIcon from "@mui/icons-material/Download";
import { motion } from "framer-motion";
import BrokenImageIcon from "@mui/icons-material/BrokenImage";
import StitchDialog from "./StitchDialog";
import StitchedChildrenDialog from "./StitchedChildrenDialog";
import { url_mongo } from "../../constants/baseUrl";

const MagazineStitchGrid = ({
  data = [],
  loading,
  onSelectionChange,
  onStitchSuccess,
}) => {
  const theme = useTheme();
  const [imageErrors, setImageErrors] = useState(new Set());
  const [stitchDialogOpen, setStitchDialogOpen] = useState(false);
  const [childrenDialogOpen, setChildrenDialogOpen] = useState(false);
  const [selectedParentArticle, setSelectedParentArticle] = useState(null);
  const [downloadingIds, setDownloadingIds] = useState(new Set());

  // ✅ Safe date formatter
  const formatDate = useCallback((dateValue) => {
    if (!dateValue) return "—";
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString();
    } catch {
      return "—";
    }
  }, []);

  // ✅ Sort by publication and page
  const sortedData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return [...data].sort((a, b) => {
      const pubA = a?.publicationInfo?.name?.toLowerCase() || "";
      const pubB = b?.publicationInfo?.name?.toLowerCase() || "";
      if (pubA !== pubB) return pubA.localeCompare(pubB);
      return (
        (a?.articleData?.pageNumber || 0) - (b?.articleData?.pageNumber || 0)
      );
    });
  }, [data]);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const rowsPerPage = 20;

  // ✅ Track previous callback to prevent infinite loops
  const prevCallbackRef = useRef(onSelectionChange);

  // Notify parent when selection changes
  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedIds);
    }
    prevCallbackRef.current = onSelectionChange;
  }, [selectedIds, onSelectionChange]);

  //  Filter + pagination
  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return sortedData.filter(
      (item) =>
        item.articleData?.headlines?.toLowerCase().includes(s) ||
        item.publicationInfo?.name?.toLowerCase().includes(s)
    );
  }, [sortedData, search]);

  const totalPages = Math.ceil(filtered.length / rowsPerPage);
  const paginated = filtered.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const toggleSelect = useCallback((id) => {
    if (!id) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  // ✅ Handle image loading errors
  const handleImageError = useCallback((id) => {
    setImageErrors((prev) => new Set(prev).add(id));
  }, []);

  // Get selected articles for stitching
  const selectedArticles = useMemo(() => {
    return sortedData.filter((item) => selectedIds.includes(item?.articleId));
  }, [sortedData, selectedIds]);

  // Handle stitch success
  const handleStitchSuccess = useCallback(() => {
    setSelectedIds([]);
    setStitchDialogOpen(false);
    onStitchSuccess?.();
  }, [onStitchSuccess]);

  // Handle view stitched children
  const handleViewChildren = useCallback((article) => {
    setSelectedParentArticle(article);
    setChildrenDialogOpen(true);
  }, []);

  // Handle unstitch success
  const handleUnstitchSuccess = useCallback(() => {
    setChildrenDialogOpen(false);
    onStitchSuccess?.();
  }, [onStitchSuccess]);

  // Handle PDF download
  const handleDownloadPDF = useCallback(async (articleId) => {
    if (!articleId) return;

    // Add to downloading state
    setDownloadingIds((prev) => new Set(prev).add(articleId));

    try {
      const downloadUrl = `${url_mongo}/readArticleFile?articleId=${articleId}&fileType=pdf`;

      // Fetch the PDF as a blob
      const response = await fetch(downloadUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch PDF");
      }

      const blob = await response.blob();

      // Create a blob URL and trigger download
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `article_${articleId}.pdf`;
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the blob URL
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Error downloading PDF:", error);
      // Fallback: open in new tab if download fails
      window.open(
        `${url_mongo}/readArticleFile?articleId=${articleId}&fileType=pdf`,
        "_blank"
      );
    } finally {
      // Remove from downloading state
      setDownloadingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(articleId);
        return newSet;
      });
    }
  }, []);

  return (
    <Box sx={{ px: 1, mt: 1 }}>
      {/* 🔍 Search + Pagination */}
      <Box
        sx={{
          mb: 2.5,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          p: 1.5,
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <TextField
            size="small"
            placeholder="🔍 Search by headline or publication..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            sx={{
              minWidth: { xs: "100%", sm: 280 },
              "& .MuiOutlinedInput-root": {
                borderRadius: 1.5,
                backgroundColor: theme.palette.grey[50],
                "&:hover": {
                  backgroundColor: theme.palette.action.hover,
                },
                "&.Mui-focused": {
                  backgroundColor: theme.palette.background.paper,
                },
              },
            }}
          />
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Chip
              label={`Total: ${sortedData.length}`}
              size="small"
              color="primary"
              variant="filled"
              sx={{ fontWeight: 600 }}
            />
            {search && filtered.length !== sortedData.length && (
              <Chip
                label={`Filtered: ${filtered.length}`}
                size="small"
                color="secondary"
                variant="outlined"
                sx={{ fontWeight: 600 }}
              />
            )}
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<MergeIcon />}
            onClick={() => setStitchDialogOpen(true)}
            disabled={selectedIds.length < 2}
          >
            Stitch ({selectedIds.length})
          </Button>
          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, val) => setPage(val)}
              color="primary"
              size="small"
              sx={{
                "& .MuiPaginationItem-root": {
                  fontWeight: 500,
                },
              }}
            />
          )}
        </Box>
      </Box>

      {/* 🖼️ Magazine Image Grid */}
      <Grid container spacing={1.5}>
        {paginated.map((item) => {
          if (!item) return null;

          const id = item.articleId;
          if (!id) return null;

          const isSelected = selectedIds.includes(id);
          const hasImageError = imageErrors.has(id);
          const isParent = item?.articleStitch?.isMainArticle === true;
          const img = item.imageUrl;
          const headline = item?.articleData?.headlines || "—";
          const publication = item?.publicationInfo?.name || "—";
          const pageNumber = item?.articleData?.pageNumber || "—";
          const articleDate = formatDate(item?.articleInfo?.articleDate);
          const uploadDate = formatDate(item?.uploadInfo?.uploadDate);

          return (
            <Grid item xs={12} sm={6} md={4} lg={2.4} xl={2} key={id}>
              <motion.div
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  variant="outlined"
                  sx={{
                    position: "relative",
                    borderRadius: 2,
                    overflow: "hidden",
                    boxShadow: isSelected
                      ? `0 0 0 2px ${theme.palette.primary.main}`
                      : 2,
                    transition: "0.3s",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* ✅ Checkbox */}
                  <Checkbox
                    checked={isSelected}
                    onChange={() => toggleSelect(id)}
                    sx={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      zIndex: 2,
                      backgroundColor: theme.palette.background.paper,
                      opacity: 0.9,
                      borderRadius: "50%",
                    }}
                  />

                  {/* ✅ Parent Article Indicator */}
                  {isParent && (
                    <Tooltip title="View stitched children" arrow>
                      <IconButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewChildren(item);
                        }}
                        sx={{
                          position: "absolute",
                          top: 6,
                          left: 6,
                          zIndex: 2,
                          backgroundColor: theme.palette.secondary.main,
                          color: theme.palette.secondary.contrastText,
                          width: 36,
                          height: 36,
                          "&:hover": {
                            backgroundColor: theme.palette.secondary.dark,
                          },
                        }}
                        size="small"
                      >
                        <CallSplitIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Tooltip>
                  )}

                  {/* ✅ PDF Download Button */}
                  <Tooltip
                    title={
                      downloadingIds.has(id) ? "Downloading..." : "Download PDF"
                    }
                    arrow
                  >
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadPDF(id);
                      }}
                      disabled={downloadingIds.has(id)}
                      sx={{
                        position: "absolute",
                        top: 6,
                        left: isParent ? 48 : 6, // Adjust position if parent indicator exists
                        zIndex: 2,
                        backgroundColor: downloadingIds.has(id)
                          ? theme.palette.grey[400]
                          : theme.palette.success.main,
                        color: downloadingIds.has(id)
                          ? theme.palette.grey[600]
                          : theme.palette.success.contrastText,
                        width: 36,
                        height: 36,
                        "&:hover": {
                          backgroundColor: downloadingIds.has(id)
                            ? theme.palette.grey[400]
                            : theme.palette.success.dark,
                        },
                      }}
                      size="small"
                    >
                      {downloadingIds.has(id) ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <DownloadIcon sx={{ fontSize: 18 }} />
                      )}
                    </IconButton>
                  </Tooltip>

                  {/* ✅ Image with error handling (clickable for selection) */}
                  {hasImageError ? (
                    <Box
                      onClick={() => toggleSelect(id)}
                      sx={{
                        width: "100%",
                        height: 320,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: theme.palette.grey[100],
                        cursor: "pointer",
                        color: "text.secondary",
                      }}
                    >
                      <BrokenImageIcon
                        sx={{ fontSize: 48, mb: 1, opacity: 0.5 }}
                      />
                      <Typography variant="caption" sx={{ opacity: 0.7 }}>
                        Image unavailable
                      </Typography>
                    </Box>
                  ) : (
                    <CardMedia
                      component="img"
                      image={img}
                      alt={headline}
                      loading="lazy"
                      onClick={() => toggleSelect(id)}
                      onError={() => handleImageError(id)}
                      sx={{
                        width: "100%",
                        height: 320,
                        objectFit: "contain",
                        backgroundColor: theme.palette.grey[100],
                        cursor: "pointer",
                      }}
                    />
                  )}

                  {/* 🧾 Compact info section */}
                  <CardContent
                    sx={{
                      py: 0.8,
                      px: 1.2,
                      backgroundColor: theme.palette.grey[50],
                    }}
                  >
                    {/* Headline */}
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        color: "text.primary",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        mb: 0.3,
                      }}
                    >
                      {headline}
                    </Typography>

                    {/* Article ID */}
                    <Typography
                      variant="caption"
                      sx={{
                        color: "primary.main",
                        fontWeight: 600,
                        display: "block",
                        mb: 0.5,
                      }}
                    >
                      ID: {id}
                    </Typography>

                    {/* Metadata row */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 0.3,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                      >
                        {publication}
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                      >
                        Pg {pageNumber}
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                      >
                        AD: {articleDate}
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                      >
                        UD: {uploadDate}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          );
        })}
      </Grid>

      {/* 📄 Empty/Loading states */}
      {loading && (
        <Typography
          align="center"
          sx={{ mt: 4, color: "text.secondary", fontStyle: "italic" }}
        >
          Loading magazine pages...
        </Typography>
      )}
      {!loading && filtered.length === 0 && (
        <Typography
          align="center"
          sx={{ mt: 4, color: "text.secondary", fontStyle: "italic" }}
        >
          No results found.
        </Typography>
      )}

      {/* Stitch Dialog */}
      <StitchDialog
        open={stitchDialogOpen}
        onClose={() => setStitchDialogOpen(false)}
        selectedArticles={selectedArticles}
        onSuccess={handleStitchSuccess}
      />

      {/* Stitched Children Dialog */}
      <StitchedChildrenDialog
        open={childrenDialogOpen}
        onClose={() => setChildrenDialogOpen(false)}
        parentArticle={selectedParentArticle}
        onUnstitchSuccess={handleUnstitchSuccess}
      />
    </Box>
  );
};

MagazineStitchGrid.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
  onSelectionChange: PropTypes.func,
  onStitchSuccess: PropTypes.func,
};

export default MagazineStitchGrid;
