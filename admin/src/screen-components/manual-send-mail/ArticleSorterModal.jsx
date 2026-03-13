import { useState, useEffect, useRef } from "react";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import {
  getMailerArticles,
  updateArticleWithLatestClustering,
} from "../../api/manualSendMail/mailerClusters";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  Paper,
  Skeleton,
  useTheme,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SortIcon from "@mui/icons-material/Sort";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ArticleIcon from "@mui/icons-material/Article";
import LinkIcon from "@mui/icons-material/Link";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CategoryIcon from "@mui/icons-material/Category";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import toast from "react-hot-toast";

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

import { useThemeContext } from "../../context/ThemeContext";
import DivisionGroup from "./article-sorter/DivisionGroup";
import ArticleCard from "./article-sorter/ArticleCard";

const ArticleSorterModal = ({ clientId = "AMAZONLEAD" }) => {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [activeItem, setActiveItem] = useState(null); // for DragOverlay

  const [expandedItems, setExpandedItems] = useState({});
  const [expandedSimilar, setExpandedSimilar] = useState({});
  const [expandedDivisions, setExpandedDivisions] = useState({});
  const [expandedSimilarItems, setExpandedSimilarItems] = useState({});

  const theme = useTheme();
  const { gradient, themeColors } = useThemeContext();

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  // ── Sensors: require 8px movement before starting drag ──
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  // ── API Query ──
  const { data: apiData, isLoading: apiLoading } = useApiQuery({
    key: "mailerArticles",
    apiFn: getMailerArticles,
    params: { clientId },
    enabled: open,
  });

  useEffect(() => {
    if (apiData) {
      // Handle both direct array and nested object responses
      const articleArray = Array.isArray(apiData)
        ? apiData
        : apiData?.data || apiData?.responseData || [];
      setData(articleArray);
      setOriginalData(JSON.parse(JSON.stringify(articleArray || [])));
    }
  }, [apiData, open]);

  // ── Mutation ──
  const { mutate: updateArticleMutation } = useApiMutation({
    mutationFn: updateArticleWithLatestClustering,
    onSuccess: (res) => console.log("Update successful", res),
    onError: (err) => console.error("Error updating article:", err),
  });

  const updateArticle = (articleId, updateData) => {
    updateArticleMutation({ clientId, articleId, updateData });
  };

  // ── Save Changes ──
  const handleSaveChanges = () => {
    if (!clientId || clientId.trim() === "") {
      toast.error("Please select a client first!");
      return;
    }

    const changed = [];
    const findOriginal = (id) => {
      for (const div of originalData || []) {
        const found = (div.articles || []).find(
          (a) => a.main?.article_id === id,
        );
        if (found) return found;
      }
      return null;
    };

    for (const div of data || []) {
      for (const art of div.articles || []) {
        const id = art.main?.article_id;
        const orig = findOriginal(id);
        const newScore = art.main?.article?.top_score;
        const oldScore = orig?.main?.article?.top_score;
        if (newScore !== undefined && String(newScore) !== String(oldScore)) {
          changed.push({ articleId: id, top_score: newScore });
        }
      }
    }

    changed.forEach((c) =>
      updateArticle(c.articleId, { top_score: c.top_score }),
    );

    toast.success(
      changed.length > 0
        ? `${changed.length} article(s) saved successfully!`
        : "No changes to save",
    );

    setOriginalData(JSON.parse(JSON.stringify(data || [])));
    handleClose();
  };

  // ── helpers ──
  const findDivisionAndIndex = (articleId) => {
    for (let di = 0; di < data.length; di++) {
      const articles = data[di].articles || [];
      const ai = articles.findIndex(
        (a) => String(a?.main?.article_id) === String(articleId),
      );
      if (ai !== -1) return { divisionIndex: di, articleIndex: ai };
    }
    return null;
  };

  // ── DnD handlers ──
  const handleDragStart = ({ active }) => {
    const loc = findDivisionAndIndex(active.id);
    if (loc) {
      setActiveItem(data[loc.divisionIndex].articles[loc.articleIndex]);
    }
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveItem(null);
    if (!over || active.id === over.id) return;

    const srcLoc = findDivisionAndIndex(active.id);
    const dstLoc = findDivisionAndIndex(over.id);

    if (!srcLoc || !dstLoc) return;

    // Only allow reorder within same division
    if (srcLoc.divisionIndex !== dstLoc.divisionIndex) {
      toast.error("Cannot move articles between divisions");
      return;
    }

    const newData = JSON.parse(JSON.stringify(data));
    const articles = newData[srcLoc.divisionIndex].articles;

    // Reorder
    const reordered = arrayMove(
      articles,
      srcLoc.articleIndex,
      dstLoc.articleIndex,
    );

    // Recalculate top_score for the moved item
    const newIndex = dstLoc.articleIndex;
    const aboveScore =
      newIndex > 0
        ? Number(reordered[newIndex - 1]?.main?.article?.top_score)
        : NaN;
    const belowScore =
      newIndex < reordered.length - 1
        ? Number(reordered[newIndex + 1]?.main?.article?.top_score)
        : NaN;

    let newScore;
    if (aboveScore !== null && belowScore !== null) {
      // ensure lower < new < upper
      const lower = Math.min(aboveScore, belowScore);
      const upper = Math.max(aboveScore, belowScore);
      // pick a value strictly between
      if (upper - lower <= Number.EPSILON) {
        newScore = upper - Math.random() * 0.0001;
      } else {
        newScore = lower + Math.random() * (upper - lower);
      }
    } else if (aboveScore === null && belowScore !== null) {
      // moved to top: pick slightly above below
      newScore = belowScore + (Math.random() * 10 + 1);
    } else if (belowScore === null && aboveScore !== null) {
      // moved to bottom: pick slightly below above
      newScore = aboveScore - 0.0002;
    } else {
      newScore = Math.random() * 100;
    }

    // normalize to reasonable precision and prevent negative scores
    newScore = Number(newScore.toFixed(6));
    const MIN_TOP_SCORE = 0.000001;
    if (Number.isNaN(newScore) || newScore < MIN_TOP_SCORE) {
      newScore = MIN_TOP_SCORE;
    }

    // Ensure newScore is strictly different from neighbors and other scores in this division
    const epsilon = 0.000001;
    const existingScores = articles
      .map((a, i) =>
        i === newIndex ? null : getScore(a.main?.article?.top_score),
      )
      .filter((s) => s !== null);

    const isEqualTo = (val1, val2) => {
      if (
        val1 === null ||
        val2 === null ||
        val1 === undefined ||
        val2 === undefined
      )
        return false;
      return Math.abs(Number(val1) - Number(val2)) <= epsilon;
    };

    let attempts = 0;
    while (
      attempts < 20 &&
      (existingScores.some((s) => isEqualTo(s, newScore)) ||
        isEqualTo(newScore, aboveScore) ||
        isEqualTo(newScore, belowScore))
    ) {
      attempts += 1;
      if (aboveScore !== null && belowScore !== null) {
        const lower = Math.min(aboveScore, belowScore);
        const upper = Math.max(aboveScore, belowScore);
        // pick midpoint plus a tiny jitter to avoid exact equality
        newScore =
          lower + (upper - lower) * (0.5 + (Math.random() - 0.5) * 0.1);
      } else {
        newScore = newScore + (Math.random() * 0.0001 + epsilon);
      }
      newScore = Number(newScore.toFixed(6));
      if (newScore < MIN_TOP_SCORE) newScore = MIN_TOP_SCORE;
    }

    // final safety: if still colliding, nudge by small incremental epsilon
    if (
      existingScores.some((s) => isEqualTo(s, newScore)) ||
      isEqualTo(newScore, aboveScore) ||
      isEqualTo(newScore, belowScore)
    ) {
      newScore = Number((newScore + epsilon * (attempts + 1)).toFixed(6));
      if (newScore < MIN_TOP_SCORE) newScore = MIN_TOP_SCORE;
    }

    if (!reorderedItem.main) reorderedItem.main = {};
    if (!reorderedItem.main.article) reorderedItem.main.article = {};
    reorderedItem.main.article.top_score = newScore;

    divisionData.articles = articles;
    newData[divisionIndex] = divisionData;

    setData(newData);
  };

  const toggleExpanded = (articleId) => {
    setExpandedItems((prev) => ({
      ...prev,
      [articleId]: !prev[articleId],
    }));
  };

  const toggleSimilarExpanded = (articleId) => {
    setExpandedSimilar((prev) => ({
      ...prev,
      [articleId]: !prev[articleId],
    }));
  };

  const toggleSimilarItemExpanded = (similarArticleId) => {
    setExpandedSimilarItems((prev) => ({
      ...prev,
      [similarArticleId]: !prev[similarArticleId],
    }));
  };

  const toggleDivisionExpanded = (division) => {
    setExpandedDivisions((prev) => ({
      ...prev,
      [division]: !prev[division],
    }));
  };

  // Render Article Card
  const renderArticleCard = (item, provided, snapshot) => {
    const articleId = item.main.article_id;
    const currentViewMode = viewMode[articleId] || 0;
    const isExpanded = expandedItems[articleId];

    return (
      <Paper
        ref={provided.innerRef}
        {...provided.draggableProps}
        elevation={snapshot.isDragging ? 8 : 2}
        sx={{
          mb: 1,
          mt: 1,
          overflow: "hidden",
          transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
          border: "2px solid",
          borderColor: snapshot.isDragging ? "primary.main" : "transparent",
          background: snapshot.isDragging
            ? (theme) =>
                theme.palette.mode === "dark"
                  ? "linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.04) 100%)"
                  : "linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(156, 39, 176, 0.1) 100%)"
            : "background.paper",
          borderRadius: 2,
          ...(snapshot.isDragging && {
            zIndex: 1300,
            willChange: "transform",
            boxShadow: theme.shadows[12],
          }),
          "&:hover": {
            borderColor: "primary.light",
            boxShadow: theme.shadows[4],
          },
        }}
      >
        {/* Card Header */}
        <Box
          sx={{
            p: 1,
            display: "flex",
            alignItems: "flex-start",
            gap: 1,
            background: (theme) =>
              theme.palette.mode === "dark"
                ? "linear-gradient(90deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)"
                : "linear-gradient(90deg, rgba(25, 118, 210, 0.05) 0%, rgba(156, 39, 176, 0.05) 100%)",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box
            {...provided.dragHandleProps}
            sx={{
              color: "text.disabled",
              cursor: "grab",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 20,
              borderRadius: 1,
              bgcolor: "action.hover",
              transition: "all 0.2s",
              "&:hover": {
                color: "primary.main",
                bgcolor: "primary.light",
                transform: "scale(1.1)",
              },
              "&:active": {
                cursor: "grabbing",
              },
            }}
          >
            <DragIndicatorIcon />
          </Box>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              fontWeight="700"
              gutterBottom
              sx={{
                fontSize: "0.8rem",
                lineHeight: 1.4,
                color: "primary.main",
              }}
            >
              {item.main.article.title}
            </Typography>

            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                textDecoration="underline"
                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              >
                {item.main.article.source_name}
              </Typography>
              {/* <Chip
                                icon={<TrendingUpIcon />}
                                label={`Score: ${item.main.article.top_score}`}
                                size="small"
                                color="primary"
                                sx={{ fontWeight: 600 }}
                            /> */}
              {item.similar && item.similar.length > 0 && (
                <Chip
                  label={`${item.similar.length} Similar`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
              )}
            </Box>
          </Box>

          <Button
            size="small"
            variant={isExpanded ? "contained" : "outlined"}
            onClick={() => toggleExpanded(articleId)}
            sx={{
              minWidth: 100,
              transition: "all 0.3s",
            }}
          >
            {isExpanded ? "Hide Details" : "Show Details"}
          </Button>
        </Box>

        {/* Expandable Content */}
        <Fade in={isExpanded} timeout={300}>
          <Box sx={{ display: isExpanded ? "block" : "none", p: 3 }}>
            {/* Main Article Summary */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                mb: 2.5,
                background: (theme) =>
                  theme.palette.mode === "dark"
                    ? "linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%)"
                    : "linear-gradient(135deg, rgba(25, 118, 210, 0.08) 0%, rgba(156, 39, 176, 0.08) 100%)",
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
              >
                <ArticleIcon color="primary" fontSize="small" />
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  color="primary"
                >
                  Article Summary
                </Typography>
              </Box>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ lineHeight: 1.7 }}
              >
                {item.main.article.summary}
              </Typography>
            </Paper>

            {/* Main Article Details Grid */}
            <Typography
              variant="body2"
              fontWeight="bold"
              color="text.primary"
              gutterBottom
              sx={{ mb: 2 }}
            >
              Main Article Details
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  md: "1fr 1fr 1fr",
                },
                gap: 2,
                mb: 3,
              }}
            >
              {/* Article ID */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(25, 118, 210, 0.05)",
                  border: "1px solid",
                  borderColor: "primary.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <ArticleIcon color="primary" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Article ID
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                  sx={{ fontFamily: "monospace" }}
                >
                  {item.main.article_id}
                </Typography>
              </Paper>

              {/* Social Feed ID */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(25, 118, 210, 0.05)",
                  border: "1px solid",
                  borderColor: "primary.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <CategoryIcon color="primary" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Social Feed ID
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                  sx={{ fontFamily: "monospace" }}
                >
                  {item.main.article.socialFeedId}
                </Typography>
              </Paper>

              {/* Article Type */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(25, 118, 210, 0.05)",
                  border: "1px solid",
                  borderColor: "primary.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <CategoryIcon color="primary" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Article Type
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                >
                  {item.articleType}
                </Typography>
              </Paper>

              {/* Division */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(76, 175, 80, 0.05)",
                  border: "1px solid",
                  borderColor: "primary.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <CategoryIcon color="primary" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Division
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                >
                  {item.main.division}
                </Typography>
              </Paper>

              {/* Sub-Division */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(156, 39, 176, 0.05)",
                  border: "1px solid",
                  borderColor: "secondary.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "secondary.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <CategoryIcon color="secondary" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Sub-Division
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                >
                  {item.main.subDivision}
                </Typography>
              </Paper>

              {/* Combined Weight */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(255, 152, 0, 0.05)",
                  border: "1px solid",
                  borderColor: "warning.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "warning.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <TrendingUpIcon color="warning" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Combined Weight
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                >
                  {item.main.combined_weight}
                </Typography>
              </Paper>

              {/* Parent Status */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : item.isParent
                        ? "rgba(76, 175, 80, 0.05)"
                        : "rgba(158, 158, 158, 0.05)",
                  border: "1px solid",
                  borderColor: item.isParent ? "primary.light" : "divider",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: item.isParent
                      ? "primary.main"
                      : "text.secondary",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <ArticleIcon
                    color={item.isParent ? "primary" : "disabled"}
                    fontSize="small"
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Article Status
                  </Typography>
                </Box>
                <Chip
                  label={item.isParent ? "Parent Article" : "Child Article"}
                  size="small"
                  color={item.isParent ? "primary" : "default"}
                  sx={{ fontWeight: "bold" }}
                />
              </Paper>

              {/* Source Name */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(33, 150, 243, 0.05)",
                  border: "1px solid",
                  borderColor: "info.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "info.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <ArticleIcon color="info" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Source Name
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                >
                  {item.main.article.source_name}
                </Typography>
              </Paper>

              {/* Top Score */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(76, 175, 80, 0.05)",
                  border: "1px solid",
                  borderColor: "primary.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <TrendingUpIcon color="primary" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Top Score
                  </Typography>
                </Box>
                <Chip
                  label={item.main.article.top_score}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: "bold" }}
                />
              </Paper>

              {/* Clustering Time */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  background: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(33, 150, 243, 0.05)",
                  border: "1px solid",
                  borderColor: "info.light",
                  borderRadius: 2,
                  transition: "all 0.2s",
                  "&:hover": {
                    borderColor: "info.main",
                    transform: "translateY(-2px)",
                    boxShadow: theme.shadows[2],
                  },
                }}
              >
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
                >
                  <CalendarTodayIcon color="info" fontSize="small" />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="600"
                  >
                    Clustering Time
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  color="text.primary"
                  sx={{ fontSize: "0.8rem" }}
                >
                  {new Date(item.clusteringDateTime).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Typography>
              </Paper>
            </Box>

            {/* Article URL */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mb: 3,
                background: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.03)"
                    : "rgba(25, 118, 210, 0.05)",
                border: "1px solid",
                borderColor: "primary.light",
                borderRadius: 2,
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
              >
                <LinkIcon color="primary" fontSize="small" />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight="600"
                >
                  Article URL
                </Typography>
              </Box>
              <Tooltip title="Open in new tab">
                <a
                  href={item.main.article.article_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: theme.palette.primary.main,
                    textDecoration: "none",
                    fontSize: "0.875rem",
                    wordBreak: "break-all",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {item.main.article.article_url} →
                </a>
              </Tooltip>
            </Paper>

            {/* Similar Articles Section */}
            {item.similar && item.similar.length > 0 && (
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    color="primary.main"
                  >
                    Similar Articles ({item.similar.length})
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Chip
                      label={`${item.similar.length} Article${item.similar.length > 1 ? "s" : ""}`}
                      size="small"
                      color="primary"
                      sx={{ fontWeight: "bold" }}
                    />
                    <Button
                      size="small"
                      variant={
                        expandedSimilar[articleId] ? "contained" : "outlined"
                      }
                      onClick={() => toggleSimilarExpanded(articleId)}
                      sx={{
                        minWidth: 100,
                        transition: "all 0.3s",
                      }}
                    >
                      {expandedSimilar[articleId]
                        ? "Hide Similar"
                        : "Show Similar"}
                    </Button>
                  </Box>
                </Box>

                <Fade in={expandedSimilar[articleId]} timeout={300}>
                  <Box
                    sx={{
                      display: expandedSimilar[articleId] ? "block" : "none",
                    }}
                  >
                    {item.similar.map((similarArticle, idx) => {
                      const isSimExpanded =
                        expandedSimilarItems[similarArticle.article_id];
                      return (
                        <Paper
                          key={similarArticle.article_id}
                          elevation={0}
                          sx={{
                            mb: 2,
                            background: (theme) =>
                              theme.palette.mode === "dark"
                                ? "linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)"
                                : alpha(theme.palette.primary.main, 0.08),
                            border: "2px solid",
                            borderColor: isSimExpanded
                              ? "primary.main"
                              : "primary.light",
                            borderRadius: 2,
                            overflow: "hidden",
                            transition: "all 0.3s ease",
                          }}
                        >
                          {/* Similar Article Header - Always Visible */}
                          <Box
                            sx={{
                              p: 2,
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "space-between",
                              gap: 2,
                              cursor: "pointer",
                              "&:hover": { bgcolor: "rgba(0,0,0,0.02)" },
                            }}
                            onClick={() =>
                              toggleSimilarItemExpanded(
                                similarArticle.article_id,
                              )
                            }
                          >
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 1,
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <Chip
                                  label={`Similar #${idx + 1}`}
                                  size="small"
                                  color="primary"
                                  sx={{ fontWeight: "bold", height: 24 }}
                                />
                                <Typography
                                  variant="subtitle2"
                                  fontWeight="bold"
                                  color="text.primary"
                                  sx={{ lineHeight: 1.3 }}
                                >
                                  {similarArticle.article.title}
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  gap: 1,
                                  alignItems: "center",
                                }}
                              >
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  Score: {similarArticle.article.top_score}
                                </Typography>
                                <Box
                                  component="span"
                                  sx={{
                                    width: 4,
                                    height: 4,
                                    borderRadius: "50%",
                                    bgcolor: "text.disabled",
                                  }}
                                />
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                >
                                  {similarArticle.article.source_name}
                                </Typography>
                              </Box>
                            </Box>

                            <Button
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSimilarItemExpanded(
                                  similarArticle.article_id,
                                );
                              }}
                              sx={{ minWidth: "auto", p: 0.5 }}
                            >
                              {isSimExpanded ? "Hide" : "View"}
                            </Button>
                          </Box>

                          {/* Collapsible Content */}
                          <Fade in={isSimExpanded} unmountOnExit>
                            <Box sx={{ p: 2, pt: 0 }}>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                  mb: 2,
                                  mt: 1,
                                  lineHeight: 1.6,
                                  p: 1.5,
                                  bgcolor: "background.paper",
                                  borderRadius: 1,
                                }}
                              >
                                {similarArticle.article.summary}
                              </Typography>

                              <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "1fr 1fr",
                                  },
                                  gap: 1.5,
                                }}
                              >
                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight="600"
                                  >
                                    Article ID
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight="bold"
                                    sx={{ fontFamily: "monospace" }}
                                  >
                                    {similarArticle.article_id}
                                  </Typography>
                                </Box>

                                <Box>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight="600"
                                  >
                                    Social Feed ID
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    fontWeight="bold"
                                    sx={{ fontFamily: "monospace" }}
                                  >
                                    {similarArticle.article.socialFeedId}
                                  </Typography>
                                </Box>

                                <Box sx={{ gridColumn: "1 / -1" }}>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    fontWeight="600"
                                  >
                                    URL
                                  </Typography>
                                  <Tooltip title="Open in new tab">
                                    <a
                                      href={similarArticle.article.article_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        color: theme.palette.primary.main,
                                        textDecoration: "none",
                                        fontSize: "0.875rem",
                                        wordBreak: "break-all",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "4px",
                                      }}
                                    >
                                      {similarArticle.article.article_url} →
                                    </a>
                                  </Tooltip>
                                </Box>
                              </Box>
                            </Box>
                          </Fade>
                        </Paper>
                      );
                    })}
                  </Box>
                </Fade>
              </Box>
            )}
          </Box>
        </Fade>
      </Paper>
    );
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={<SortIcon />}
        onClick={handleOpen}
        size="small"
        sx={{
          ml: 1,
          background:
            themeColors.length > 1 ? gradient : theme.palette.primary.main,
          color: theme.palette.primary.contrastText,
          "&:hover": {
            background:
              themeColors.length > 1 ? gradient : theme.palette.primary.dark,
            filter: "brightness(0.9)",
          },
        }}
      >
        Arrange My Articles
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        fullScreen
        scroll="paper"
        aria-labelledby="article-sorter-title"
        PaperProps={{
          sx: {
            background: (t) =>
              t.palette.mode === "dark"
                ? t.palette.background.default
                : "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          },
        }}
      >
        <DialogTitle
          id="article-sorter-title"
          sx={{
            background: (t) =>
              `linear-gradient(135deg, ${t.palette.primary.main} 0%, ${t.palette.primary.dark} 100%)`,
            color: "primary.contrastText",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            py: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <SortIcon />
            <Typography variant="h5" component="div" fontWeight="bold">
              Arrange Articles by Division
            </Typography>
          </Box>
          <IconButton onClick={handleClose} sx={{ color: "inherit" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 2 }}>
          {(!clientId || clientId.trim() === "") && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                ⚠️ Please select a client first
              </Typography>
              <Typography variant="body2">
                You need to select a client before you can arrange articles.
              </Typography>
            </Alert>
          )}

          {apiLoading ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {[1, 2, 3, 4].map((i) => (
                <Paper key={i} elevation={0} sx={{ p: 2, borderRadius: 2 }}>
                  <Skeleton
                    variant="rectangular"
                    height={36}
                    sx={{ borderRadius: 1 }}
                  />
                  <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                    <Skeleton variant="text" width="60%" />
                    <Skeleton variant="text" width="30%" />
                  </Box>
                  <Box sx={{ mt: 1 }}>
                    <Skeleton
                      variant="rectangular"
                      height={80}
                      sx={{ borderRadius: 1 }}
                    />
                  </Box>
                </Paper>
              ))}
            </Box>
          ) : (
            <DragDropContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 3,
                  alignItems: "start",
                }}
              >
                {data.map((divisionGroup) => {
                  const isDivisionExpanded =
                    expandedDivisions[divisionGroup.division] !== false; // Default to expanded
                  return (
                    <Paper
                      key={divisionGroup.division}
                      elevation={3}
                      sx={{
                        borderRadius: 3,
                        overflow: "hidden",
                        border: "2px solid",
                        borderColor: divisionGroup.show
                          ? "primary.main"
                          : "divider",
                        transition: "all 0.3s ease",
                        width: "100%",
                        "&:hover": {
                          boxShadow: theme.shadows[6],
                          transform: "translateY(-2px)",
                        },
                      }}
                    >
                      {/* Division Header */}
                      <Box
                        sx={{
                          py: 0.75,
                          px: 1.5,
                          background:
                            themeColors.length > 1
                              ? gradient
                              : theme.palette.primary.main,
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          cursor: "pointer",
                          "&:hover": {
                            opacity: 0.95,
                            filter: "brightness(1.1)",
                          },
                          transition: "all 0.3s ease",
                        }}
                        onClick={() =>
                          toggleDivisionExpanded(divisionGroup.division)
                        }
                      >
                        <CategoryIcon sx={{ fontSize: "1rem" }} />
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography
                            variant="body2"
                            fontWeight="600"
                            sx={{ fontSize: "0.813rem" }}
                          >
                            {divisionGroup.division}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ opacity: 0.85, fontSize: "0.688rem" }}
                          >
                            • {divisionGroup.articles.length} Articles
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 0.5,
                            alignItems: "center",
                          }}
                        >
                          {divisionGroup.show && (
                            <Chip
                              label="Vis"
                              size="small"
                              sx={{
                                bgcolor: "rgba(255, 255, 255, 0.2)",
                                color: "inherit",
                                fontWeight: "600",
                                height: 20,
                                fontSize: "0.65rem",
                                "& .MuiChip-label": { px: 0.8 },
                              }}
                            />
                          )}
                          <IconButton
                            size="small"
                            sx={{ color: "inherit", p: 0.25 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDivisionExpanded(divisionGroup.division);
                            }}
                          >
                            {isDivisionExpanded ? (
                              <ExpandLessIcon sx={{ fontSize: "1.1rem" }} />
                            ) : (
                              <ExpandMoreIcon sx={{ fontSize: "1.1rem" }} />
                            )}
                          </IconButton>
                        </Box>
                      </Box>

                      {/* Articles Droppable Area */}
                      <Collapse
                        in={isDivisionExpanded}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box sx={{ p: 1, bgcolor: "background.paper" }}>
                          <Droppable
                            droppableId={divisionGroup.division}
                            direction="vertical"
                            ignoreContainerClipping={true}
                            isDropDisabled={
                              draggedDivision !== null &&
                              draggedDivision !== divisionGroup.division
                            }
                          >
                            {(provided, snapshot) => (
                              <Box
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                sx={{
                                  minHeight: 80,
                                  p: 0.5,
                                  borderRadius: 2,
                                  display: "flex",
                                  flexDirection: "column",
                                  transition: "all 0.2s ease",
                                  bgcolor: snapshot.isDraggingOver
                                    ? "action.hover"
                                    : "transparent",
                                  opacity:
                                    draggedDivision !== null &&
                                    draggedDivision !== divisionGroup.division
                                      ? 0.5
                                      : 1,
                                  pointerEvents:
                                    draggedDivision !== null &&
                                    draggedDivision !== divisionGroup.division
                                      ? "none"
                                      : "auto",
                                  border:
                                    invalidDropTarget === divisionGroup.division
                                      ? "2px solid"
                                      : undefined,
                                  borderColor:
                                    invalidDropTarget === divisionGroup.division
                                      ? "error.main"
                                      : undefined,
                                  animation:
                                    invalidDropTarget === divisionGroup.division
                                      ? "shake 0.6s"
                                      : undefined,
                                  position: "relative",
                                }}
                              >
                                {divisionGroup.articles.length === 0 ? (
                                  <Paper
                                    elevation={0}
                                    sx={{
                                      p: 1,
                                      textAlign: "center",
                                      bgcolor: "action.hover",
                                      borderRadius: 2,
                                      border: "2px dashed",
                                      borderColor: "divider",
                                    }}
                                  >
                                    <ArticleIcon
                                      sx={{
                                        fontSize: 48,
                                        color: "text.disabled",
                                        mb: 1,
                                      }}
                                    />
                                    <Typography
                                      variant="body1"
                                      color="text.secondary"
                                      fontStyle="italic"
                                    >
                                      No articles in this division
                                    </Typography>
                                  </Paper>
                                ) : (
                                  divisionGroup.articles.map((item, index) => {
                                    const id =
                                      item.main?.article_id ??
                                      item.main?.article?.socialFeedId ??
                                      `idx-${index}`;
                                    const draggableId = `${divisionGroup.division}-${String(id)}`;
                                    return (
                                      <Draggable
                                        key={draggableId}
                                        draggableId={draggableId}
                                        index={index}
                                      >
                                        {(provided, snapshot) =>
                                          renderArticleCard(
                                            item,
                                            provided,
                                            snapshot,
                                          )
                                        }
                                      </Draggable>
                                    );
                                  })
                                )}
                                {provided.placeholder}

                                {draggedDivision !== null &&
                                  draggedDivision !==
                                    divisionGroup.division && (
                                    <Box
                                      sx={{
                                        position: "absolute",
                                        inset: 0,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        pointerEvents: "none",
                                      }}
                                    >
                                      <Paper
                                        elevation={3}
                                        sx={{
                                          bgcolor: "rgba(0,0,0,0.72)",
                                          color: "white",
                                          px: 2,
                                          py: 0.6,
                                          borderRadius: 1,
                                        }}
                                      >
                                        Can't drop outside division
                                      </Paper>
                                    </Box>
                                  )}
                              </Box>
                            )}
                          </Droppable>
                        </Box>
                      </Collapse>
                    </Paper>
                  );
                })}
              </Box>

              {/* Ghost card shown while dragging */}
              <DragOverlay>
                {activeItem ? (
                  <ArticleCard
                    item={activeItem}
                    isDragging={true}
                    isExpanded={false}
                    expandedSimilar={{}}
                    expandedSimilarItems={{}}
                    onToggleExpanded={() => {}}
                    onToggleSimilar={() => {}}
                    onToggleSimilarItem={() => {}}
                  />
                ) : null}
              </DragOverlay>
            </DragDropContext>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            p: 0,
            borderTop: "2px solid",
            borderColor: "divider",
            background: (t) =>
              t.palette.mode === "dark"
                ? "rgba(255,255,255,0.02)"
                : "linear-gradient(90deg,rgba(25,118,210,0.05) 0%,rgba(156,39,176,0.05) 100%)",
          }}
        >
          <Button
            onClick={handleClose}
            color="inherit"
            variant="outlined"
            size="large"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveChanges}
            variant="contained"
            size="large"
            disabled={!clientId || clientId.trim() === ""}
            sx={{
              background: (t) =>
                `linear-gradient(135deg, ${t.palette.primary.main} 0%, ${t.palette.primary.dark} 100%)`,
              fontWeight: "bold",
              px: 4,
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ArticleSorterModal;
