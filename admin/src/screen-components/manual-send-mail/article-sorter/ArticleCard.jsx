import {
    Typography,
    Box,
    Paper,
    Chip,
    Tooltip,
    Button,
    Collapse,
    useTheme,
} from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ArticleIcon from "@mui/icons-material/Article";
import CategoryIcon from "@mui/icons-material/Category";
import LinkIcon from "@mui/icons-material/Link";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SimilarArticleItem from "./SimilarArticleItem";

const detailCardSx = (bgColor, borderColor, shadows) => ({
    p: 2,
    background: (t) =>
        t.palette.mode === "dark" ? "rgba(255, 255, 255, 0.03)" : bgColor,
    border: "1px solid",
    borderColor,
    borderRadius: 2,
    transition: "all 0.2s",
    "&:hover": {
        borderColor: borderColor.replace(".light", ".main"),
        transform: "translateY(-2px)",
        boxShadow: shadows[2],
    },
});

const ArticleCard = ({
    item,
    isDragging = false,
    isExpanded,
    expandedSimilar,
    expandedSimilarItems,
    onToggleExpanded,
    onToggleSimilar,
    onToggleSimilarItem,
}) => {
    const theme = useTheme();

    if (!item || !item.main) return null;

    const articleId = item.main.article_id;

    return (
        <Paper
            elevation={isDragging ? 8 : 2}
            sx={{
                overflow: "hidden",
                border: "2px solid",
                borderColor: isDragging ? "primary.main" : "transparent",
                background: isDragging
                    ? (t) =>
                        t.palette.mode === "dark"
                            ? "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)"
                            : "linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(156,39,176,0.1) 100%)"
                    : "background.paper",
                borderRadius: 2,
                transition: "border-color 0.2s, box-shadow 0.2s",
                "&:hover": {
                    borderColor: isDragging ? "primary.main" : "primary.light",
                    boxShadow: theme.shadows[4],
                },
            }}
        >
            {/* ── Card Header ─────────────────────────────── */}
            <Box
                sx={{
                    p: 1,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1,
                    cursor: isDragging ? "grabbing" : "grab",
                    userSelect: "none",
                    background: (t) =>
                        isDragging
                            ? t.palette.mode === "dark"
                                ? "linear-gradient(90deg,rgba(255,255,255,0.08) 0%,rgba(255,255,255,0.04) 100%)"
                                : "linear-gradient(90deg,rgba(25,118,210,0.12) 0%,rgba(156,39,176,0.12) 100%)"
                            : t.palette.mode === "dark"
                                ? "linear-gradient(90deg,rgba(255,255,255,0.05) 0%,rgba(255,255,255,0.02) 100%)"
                                : "linear-gradient(90deg,rgba(25,118,210,0.05) 0%,rgba(156,39,176,0.05) 100%)",
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    "&:hover": {
                        background: (t) =>
                            t.palette.mode === "dark"
                                ? "linear-gradient(90deg,rgba(255,255,255,0.08) 0%,rgba(255,255,255,0.04) 100%)"
                                : "linear-gradient(90deg,rgba(25,118,210,0.08) 0%,rgba(156,39,176,0.08) 100%)",
                    },
                }}
            >
                {/* Drag handle icon */}
                <Box
                    sx={{
                        color: isDragging ? "primary.main" : "text.disabled",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 32,
                        height: 20,
                        borderRadius: 1,
                        bgcolor: "action.hover",
                        flexShrink: 0,
                    }}
                >
                    <DragIndicatorIcon />
                </Box>

                {/* Title + source */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        variant="subtitle2"
                        fontWeight="700"
                        gutterBottom
                        sx={{ fontSize: "0.8rem", lineHeight: 1.4, color: "primary.main" }}
                    >
                        {item.main.article.title}
                    </Typography>

                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                        >
                            {item.main.article.source_name}
                        </Typography>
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

                {/* Expand / collapse button — stops pointer events so it doesn't start a drag */}
                <Button
                    size="small"
                    variant={isExpanded ? "contained" : "outlined"}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleExpanded(articleId);
                    }}
                    onPointerDown={(e) => e.stopPropagation()}
                    sx={{ minWidth: 100, flexShrink: 0 }}
                >
                    {isExpanded ? "Hide Details" : "Show Details"}
                </Button>
            </Box>

            {/* ── Expandable Content ──────────────────────── */}
            <Collapse in={isExpanded} timeout={150} unmountOnExit>
                <Box sx={{ p: 3 }}>
                    {/* Summary */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 2.5,
                            mb: 2.5,
                            background: (t) =>
                                t.palette.mode === "dark"
                                    ? "linear-gradient(135deg,rgba(255,255,255,0.05) 0%,rgba(255,255,255,0.02) 100%)"
                                    : "linear-gradient(135deg,rgba(25,118,210,0.08) 0%,rgba(156,39,176,0.08) 100%)",
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "divider",
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                            <ArticleIcon color="primary" fontSize="small" />
                            <Typography variant="subtitle2" fontWeight="bold" color="primary">
                                Article Summary
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                            {item.main.article.summary}
                        </Typography>
                    </Paper>

                    {/* Details grid */}
                    <Typography variant="body2" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
                        Main Article Details
                    </Typography>
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
                            gap: 2,
                            mb: 3,
                        }}
                    >
                        <Paper elevation={0} sx={detailCardSx("rgba(25,118,210,0.05)", "primary.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <ArticleIcon color="primary" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Article ID</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontFamily: "monospace" }}>
                                {item.main.article_id}
                            </Typography>
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(25,118,210,0.05)", "primary.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <CategoryIcon color="primary" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Social Feed ID</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontFamily: "monospace" }}>
                                {item.main.article.socialFeedId}
                            </Typography>
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(25,118,210,0.05)", "primary.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <CategoryIcon color="primary" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Article Type</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold">{item.articleType}</Typography>
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(76,175,80,0.05)", "primary.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <CategoryIcon color="primary" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Division</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold">{item.main.division}</Typography>
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(156,39,176,0.05)", "secondary.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <CategoryIcon color="secondary" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Sub-Division</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold">{item.main.subDivision}</Typography>
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(255,152,0,0.05)", "warning.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <TrendingUpIcon color="warning" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Combined Weight</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold">{item.main.combined_weight}</Typography>
                        </Paper>

                        <Paper
                            elevation={0}
                            sx={{
                                p: 2,
                                background: (t) =>
                                    t.palette.mode === "dark"
                                        ? "rgba(255,255,255,0.03)"
                                        : item.isParent ? "rgba(76,175,80,0.05)" : "rgba(158,158,158,0.05)",
                                border: "1px solid",
                                borderColor: item.isParent ? "primary.light" : "divider",
                                borderRadius: 2,
                                transition: "all 0.2s",
                                "&:hover": {
                                    borderColor: item.isParent ? "primary.main" : "text.secondary",
                                    transform: "translateY(-2px)",
                                    boxShadow: theme.shadows[2],
                                },
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <ArticleIcon color={item.isParent ? "primary" : "disabled"} fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Article Status</Typography>
                            </Box>
                            <Chip
                                label={item.isParent ? "Parent Article" : "Child Article"}
                                size="small"
                                color={item.isParent ? "primary" : "default"}
                                sx={{ fontWeight: "bold" }}
                            />
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(33,150,243,0.05)", "info.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <ArticleIcon color="info" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Source Name</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold">{item.main.article.source_name}</Typography>
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(76,175,80,0.05)", "primary.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <TrendingUpIcon color="primary" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Top Score</Typography>
                            </Box>
                            <Chip label={item.main.article.top_score} size="small" color="primary" sx={{ fontWeight: "bold" }} />
                        </Paper>

                        <Paper elevation={0} sx={detailCardSx("rgba(33,150,243,0.05)", "info.light", theme.shadows)}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                <CalendarTodayIcon color="info" fontSize="small" />
                                <Typography variant="caption" color="text.secondary" fontWeight="600">Clustering Time</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontSize: "0.8rem" }}>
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
                            background: (t) =>
                                t.palette.mode === "dark"
                                    ? "rgba(255,255,255,0.03)"
                                    : "rgba(25,118,210,0.05)",
                            border: "1px solid",
                            borderColor: "primary.light",
                            borderRadius: 2,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                            <LinkIcon color="primary" fontSize="small" />
                            <Typography variant="caption" color="text.secondary" fontWeight="600">Article URL</Typography>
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

                    {/* Similar Articles */}
                    {item.similar && item.similar.length > 0 && (
                        <Box>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                                <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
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
                                        variant={expandedSimilar[articleId] ? "contained" : "outlined"}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleSimilar(articleId);
                                        }}
                                        onPointerDown={(e) => e.stopPropagation()}
                                    >
                                        {expandedSimilar[articleId] ? "Hide All Similar" : "Show All Similar"}
                                    </Button>
                                </Box>
                            </Box>

                            <Collapse in={!!expandedSimilar[articleId]} timeout={150} unmountOnExit>
                                <Box>
                                    {item.similar.map((similarArticle, idx) => (
                                        <SimilarArticleItem
                                            key={similarArticle.article_id}
                                            similarArticle={similarArticle}
                                            idx={idx}
                                            isExpanded={!!expandedSimilarItems[similarArticle.article_id]}
                                            onToggle={onToggleSimilarItem}
                                        />
                                    ))}
                                </Box>
                            </Collapse>
                        </Box>
                    )}
                </Box>
            </Collapse>
        </Paper>
    );
};

export default ArticleCard;
