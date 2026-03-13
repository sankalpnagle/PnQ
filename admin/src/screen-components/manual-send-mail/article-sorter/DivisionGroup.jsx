import {
    Typography,
    Box,
    Paper,
    Chip,
    IconButton,
    Collapse,
} from "@mui/material";
import CategoryIcon from "@mui/icons-material/Category";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ArticleIcon from "@mui/icons-material/Article";
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import SortableArticleCard from "./SortableArticleCard";

const DroppableArea = ({ id, articles, ...cardProps }) => {
    const { setNodeRef, isOver } = useDroppable({ id });
    return (
        <Box
            ref={setNodeRef}
            sx={{
                minHeight: 50,
                p: 0.5,
                borderRadius: 2,
                bgcolor: isOver ? "action.hover" : "transparent",
            }}
        >
            <SortableContext
                items={articles.map((a) => String(a.main.article_id))}
                strategy={verticalListSortingStrategy}
            >
                {articles.length === 0 ? (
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
                        <ArticleIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                        <Typography variant="body1" color="text.secondary" fontStyle="italic">
                            No articles in this division
                        </Typography>
                    </Paper>
                ) : (
                    articles.map((item) => (
                        <SortableArticleCard
                            key={String(item.main.article_id)}
                            id={String(item.main.article_id)}
                            item={item}
                            {...cardProps}
                        />
                    ))
                )}
            </SortableContext>
        </Box>
    );
};

const DivisionGroup = ({
    divisionGroup,
    isDivisionExpanded,
    onToggleDivision,
    expandedItems,
    expandedSimilar,
    expandedSimilarItems,
    onToggleExpanded,
    onToggleSimilar,
    onToggleSimilarItem,
    gradient,
    themeColors,
    theme,
}) => {
    return (
        <Paper
            elevation={3}
            sx={{
                borderRadius: 3,
                overflow: "hidden",
                border: "2px solid",
                borderColor: divisionGroup.show ? "primary.main" : "divider",
                width: "100%",
            }}
        >
            {/* Division Header */}
            <Box
                sx={{
                    py: 0.75,
                    px: 1.5,
                    background: themeColors.length > 1 ? gradient : theme.palette.primary.main,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    cursor: "pointer",
                    "&:hover": { opacity: 0.95, filter: "brightness(1.1)" },
                    transition: "all 0.3s ease",
                }}
                onClick={() => onToggleDivision(divisionGroup.division)}
            >
                <CategoryIcon sx={{ fontSize: "1rem" }} />
                <Box sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                    <Typography variant="body2" fontWeight="600" sx={{ fontSize: "0.813rem" }}>
                        {divisionGroup.division}
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.85, fontSize: "0.688rem" }}>
                        • {divisionGroup.articles.length} Articles
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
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
                            onToggleDivision(divisionGroup.division);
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
            <Collapse in={isDivisionExpanded} timeout="auto">
                <Box sx={{ p: 1, bgcolor: "background.paper" }}>
                    <DroppableArea
                        id={String(divisionGroup.division)}
                        articles={divisionGroup.articles.filter(Boolean)}
                        expandedItems={expandedItems}
                        expandedSimilar={expandedSimilar}
                        expandedSimilarItems={expandedSimilarItems}
                        onToggleExpanded={onToggleExpanded}
                        onToggleSimilar={onToggleSimilar}
                        onToggleSimilarItem={onToggleSimilarItem}
                    />
                </Box>
            </Collapse>
        </Paper>
    );
};

export default DivisionGroup;
