import {
    Typography,
    Box,
    Paper,
    Chip,
    Tooltip,
    Button,
    Collapse,
    alpha,
    useTheme,
} from "@mui/material";

const SimilarArticleItem = ({ similarArticle, idx, isExpanded, onToggle }) => {
    const theme = useTheme();

    return (
        <Paper
            elevation={0}
            sx={{
                mb: 2,
                background: (theme) => theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%)'
                    : alpha(theme.palette.primary.main, 0.08),
                border: '2px solid',
                borderColor: isExpanded ? 'primary.main' : 'primary.light',
                borderRadius: 2,
                overflow: 'hidden',
                transition: 'all 0.3s ease'
            }}
        >
            {/* Header - Always Visible */}
            <Box
                sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 2,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' }
                }}
                onClick={() => onToggle(similarArticle.article_id)}
            >
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                            label={`Similar #${idx + 1}`}
                            size="small"
                            color="primary"
                            sx={{ fontWeight: 'bold', height: 24 }}
                        />
                        <Typography variant="subtitle2" fontWeight="bold" color="text.primary" sx={{ lineHeight: 1.3 }}>
                            {similarArticle.article.title}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                            Score: {similarArticle.article.top_score}
                        </Typography>
                        <Box component="span" sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'text.disabled' }} />
                        <Typography variant="caption" color="text.secondary">
                            {similarArticle.article.source_name}
                        </Typography>
                    </Box>
                </Box>

                <Button
                    size="small"
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggle(similarArticle.article_id);
                    }}
                    sx={{ minWidth: 'auto', p: 0.5 }}
                >
                    {isExpanded ? "Hide" : "View"}
                </Button>
            </Box>

            {/* Collapsible Content */}
            <Collapse in={isExpanded} timeout={150} unmountOnExit>
                <Box sx={{ p: 2, pt: 0 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, mt: 1, lineHeight: 1.6, p: 1.5, bgcolor: 'background.paper', borderRadius: 1 }}>
                        {similarArticle.article.summary}
                    </Typography>

                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 1.5
                    }}>
                        <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight="600">Article ID</Typography>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontFamily: 'monospace' }}>
                                {similarArticle.article_id}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight="600">Social Feed ID</Typography>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontFamily: 'monospace' }}>
                                {similarArticle.article.socialFeedId}
                            </Typography>
                        </Box>

                        <Box sx={{ gridColumn: '1 / -1' }}>
                            <Typography variant="caption" color="text.secondary" fontWeight="600">URL</Typography>
                            <Tooltip title="Open in new tab">
                                <a
                                    href={similarArticle.article.article_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        color: theme.palette.primary.main,
                                        textDecoration: 'none',
                                        fontSize: '0.875rem',
                                        wordBreak: 'break-all',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                    }}
                                >
                                    {similarArticle.article.article_url} →
                                </a>
                            </Tooltip>
                        </Box>
                    </Box>
                </Box>
            </Collapse>
        </Paper>
    );
};

export default SimilarArticleItem;
