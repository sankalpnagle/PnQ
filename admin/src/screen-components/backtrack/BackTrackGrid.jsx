import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
  Avatar,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Grid,
  Pagination,
} from "@mui/material";
import {
  PlayArrow,
  CheckCircle,
  Error as ErrorIcon,
  Schedule,
  ExpandMore,
  Business,
  Language,
  CalendarToday,
  Assignment,
} from "@mui/icons-material";
import { useMemo, useState, useEffect } from "react";
import { formatMediaDate } from "../../utils/formatMediaDate";
import { BACKGROUND_COLORS } from "../../constants/colors";

const BackTrackGrid = ({ loading, data }) => {
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const trackData = useMemo(() => {
    if (!data || !Array.isArray(data)) {
      return [];
    }
    // Sort by createdAt descending (newest first)
    return [...data].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [data]);

  // Reset page to 1 when data changes
  useEffect(() => {
    setPage(1);
  }, [data]);

  // Paginate data
  const paginatedTrackData = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return trackData.slice(startIndex, endIndex);
  }, [trackData, page]);

  const totalPages = Math.ceil(trackData.length / rowsPerPage);

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "success";
      case "running":
        return "info";
      case "failed":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <CheckCircle fontSize="small" />;
      case "running":
        return <PlayArrow fontSize="small" />;
      case "failed":
        return <ErrorIcon fontSize="small" />;
      default:
        return <Schedule fontSize="small" />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ width: "100%" }}>
        <LinearProgress />
      </Box>
    );
  }

  if (!trackData || trackData.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary" align="center">
            No data found
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      <Grid container spacing={1.5}>
        {paginatedTrackData.map((track, index) => (
          <Grid item xs={12} md={6} key={track.jobId || index}>
            <Card
              variant="outlined"
              sx={{
                borderLeft: 4,
                borderLeftColor:
                  track.status === "completed"
                    ? "success.main"
                    : track.status === "running"
                    ? "primary.main"
                    : track.status === "failed"
                    ? "error.main"
                    : "grey.500",
                transition: "all 0.2s ease",
                height: "100%",
                "&:hover": {
                  boxShadow: 2,
                  transform: "translateY(-1px)",
                },
              }}
            >
          <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Avatar
                sx={{
                  bgcolor:
                    track.status === "completed"
                      ? "success.main"
                      : track.status === "running"
                      ? "primary.main"
                      : track.status === "failed"
                      ? "error.main"
                      : "grey.500",
                  width: 40,
                  height: 40,
                }}
              >
                {getStatusIcon(track.status)}
              </Avatar>

              <Box flex={1} sx={{ minWidth: 0 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  flexWrap="wrap"
                  mb={1}
                >
                  <Typography variant="body1" fontWeight={600} noWrap>
                    {track.jobId?.substring(0, 12) || "N/A"}
                  </Typography>
                  <Chip
                    label={track.status?.toUpperCase()}
                    color={getStatusColor(track.status)}
                    size="small"
                    sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }}
                  />
                  {track.progress?.progress_percent && (
                    <Chip
                      label={`${track.progress.progress_percent.toFixed(0)}%`}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        bgcolor: "primary.main",
                        color: BACKGROUND_COLORS.white,
                      }}
                    />
                  )}
                </Stack>

                <Grid container spacing={1} sx={{ mb: 1 }}>
                  <Grid item xs={6} sm={3}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <CalendarToday fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        Start: {formatMediaDate(track.startDate, "print")}
                      </Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <CalendarToday fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        End: {formatMediaDate(track.endDate, "print")}
                      </Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Language fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        Lang: {track.language?.toUpperCase() || "N/A"}
                      </Typography>
                    </Stack>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Business fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {track.company?.slice(0, 1).join(", ") || "N/A"}
                        {track.company?.length > 1 && " +" + (track.company.length - 1)}
                      </Typography>
                    </Stack>
                  </Grid>
                </Grid>

                {track.progress?.message && (
                  <Typography variant="caption" color="text.secondary" mb={0.5} display="block">
                    {track.progress.message}
                  </Typography>
                )}

                {track.error && (
                  <Chip
                    label={`Error: ${track.error}`}
                    color="error"
                    size="small"
                    icon={<ErrorIcon fontSize="small" />}
                    sx={{ mb: 0.5, height: 20 }}
                  />
                )}

                {/* Result Details */}
                {track.result && (
                  <Accordion defaultExpanded={index === 0}>
                    <AccordionSummary
                      expandIcon={<ExpandMore />}
                      sx={{ minHeight: 32, py: 0.5 }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Assignment fontSize="small" color="action" />
                        <Typography variant="body2" fontWeight={500}>
                          Result Details
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ pt: 1.5, px: 1.5 }}>
                      <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
                        <Grid item xs={6} sm={3}>
                          <Box sx={{ bgcolor: "action.hover", p: 1, borderRadius: 1 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Articles
                            </Typography>
                            <Typography variant="h6" fontWeight={600}>
                              {track.result.total_articles_processed?.toLocaleString() || 0}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Box sx={{ bgcolor: "action.hover", p: 1, borderRadius: 1 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Social Feeds
                            </Typography>
                            <Typography variant="h6" fontWeight={600}>
                              {track.result.total_social_feeds_processed?.toLocaleString() || 0}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Box sx={{ bgcolor: "action.hover", p: 1, borderRadius: 1 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Tags
                            </Typography>
                            <Typography variant="h6" fontWeight={600}>
                              {track.result.total_tags_created?.toLocaleString() || 0}
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Box sx={{ bgcolor: "action.hover", p: 1, borderRadius: 1 }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Time
                            </Typography>
                            <Typography variant="h6" fontWeight={600}>
                              {track.result.processing_time_seconds
                                ? `${(track.result.processing_time_seconds / 60).toFixed(1)}m`
                                : "N/A"}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>

                      {track.result.company_results && (
                        <Box mt={1}>
                          <Typography variant="caption" fontWeight={600} mb={0.5} display="block">
                            Company Results:
                          </Typography>
                          {Object.entries(track.result.company_results).map(
                            ([companyId, companyResult]) => (
                              <Box
                                key={companyId}
                                sx={{
                                  mb: 1,
                                  p: 1,
                                  borderRadius: 1,
                                  bgcolor: "action.hover",
                                  border: "1px solid",
                                  borderColor: "divider",
                                }}
                              >
                                <Typography variant="body2" fontWeight={600} mb={0.5}>
                                  {companyId}
                                </Typography>
                                <Grid container spacing={1}>
                                  <Grid item xs={4}>
                                    <Typography variant="caption" color="text.secondary" display="block">
                                      Articles
                                    </Typography>
                                    <Typography variant="body2" fontWeight={600}>
                                      {companyResult.articles_processed?.toLocaleString() || 0}
                                    </Typography>
                                  </Grid>
                                  <Grid item xs={4}>
                                    <Typography variant="caption" color="text.secondary" display="block">
                                      Feeds
                                    </Typography>
                                    <Typography variant="body2" fontWeight={600}>
                                      {companyResult.social_feeds_processed?.toLocaleString() || 0}
                                    </Typography>
                                  </Grid>
                                  <Grid item xs={4}>
                                    <Typography variant="caption" color="text.secondary" display="block">
                                      Tags
                                    </Typography>
                                    <Typography variant="body2" fontWeight={600}>
                                      {companyResult.tags_created?.toLocaleString() || 0}
                                    </Typography>
                                  </Grid>
                                  {companyResult.errors &&
                                    companyResult.errors.length > 0 && (
                                      <Grid item xs={12}>
                                        <Chip
                                          label={`Errors: ${companyResult.errors.length}`}
                                          color="error"
                                          size="small"
                                          sx={{ height: 20, fontSize: "0.65rem" }}
                                        />
                                      </Grid>
                                    )}
                                </Grid>
                              </Box>
                            )
                          )}
                        </Box>
                      )}
                    </AccordionDetails>
                  </Accordion>
                )}
              </Box>
            </Stack>
          </CardContent>
        </Card>
          </Grid>
        ))}
      </Grid>

      {totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={1}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            size="medium"
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </Box>
  );
};

BackTrackGrid.propTypes = {
  loading: PropTypes.bool.isRequired,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      jobId: PropTypes.string,
      startDate: PropTypes.string,
      endDate: PropTypes.string,
      company: PropTypes.arrayOf(PropTypes.string),
      language: PropTypes.string,
      status: PropTypes.string,
      progress: PropTypes.object,
      result: PropTypes.object,
      error: PropTypes.any,
      createdAt: PropTypes.string,
      updatedAt: PropTypes.string,
    })
  ),
};

export default BackTrackGrid;

