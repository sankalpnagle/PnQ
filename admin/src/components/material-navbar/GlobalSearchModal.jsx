import { useState, useCallback, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  TextField,
  Box,
  Typography,
  List,
  ListItem,
  CircularProgress,
  InputAdornment,
  IconButton,
  Paper,
  Divider,
  Alert,
  Fade,
  Slide,
  Chip,
  alpha,
  Stack,
} from "@mui/material";
import PropTypes from "prop-types";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import ArticleIcon from "@mui/icons-material/Article";
import LanguageIcon from "@mui/icons-material/Language";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import { format } from "date-fns";
import { getQc1TableDataOrCompanyWiseData } from "../../api/qc1/print/print";
import { getQc1OnlineTableDataOrCompanyWiseData } from "../../api/qc1/online/online";
import { snack } from "../../@core/providers/SnackProvider";
import { formatMediaDate } from "../../utils/formatMediaDate";
import { BACKGROUND_COLORS } from "../../constants/colors";

const GlobalSearchModal = ({ open, onClose }) => {
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const { searchIdentifier, searchType } = useMemo(() => {
    if (!searchValue) {
      return { searchIdentifier: null, searchType: null };
    }

    const trimmedValue = searchValue.trim();
    const isUrl = /^(https?:\/\/|www\.)/i.test(trimmedValue);

    if (isUrl) {
      return { searchIdentifier: trimmedValue, searchType: "link" };
    }

    const numericId = trimmedValue.replace(/[^0-9]/g, "");
    return numericId.length > 0
      ? { searchIdentifier: numericId, searchType: "id" }
      : { searchIdentifier: null, searchType: null };
  }, [searchValue]);

  const handleSearch = useCallback(async () => {
    if (!searchIdentifier) {
      snack.error("Please enter a valid Article ID, Social Feed ID, or Link");
      return;
    }

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const foundResults = [];

      if (searchType === "link") {
        const onlineResponse = await getQc1OnlineTableDataOrCompanyWiseData(
          { link: searchIdentifier },
          false
        );

        if (
          onlineResponse?.data?.responseData?.statusCode === 1 &&
          onlineResponse?.data?.responseData?.data?.length > 0
        ) {
          const onlineData = onlineResponse.data.responseData.data[0];
          const articleDate = onlineData?.feedData?.feedDateTime
            ? formatMediaDate(onlineData.feedData.feedDateTime, "online")
            : "";

          foundResults.push({
            type: "online",
            id: onlineData.socialFeedId || searchIdentifier,
            headline:
              onlineData?.feedData?.headlineSnippet ||
              onlineData?.headline ||
              "No headline",
            summary:
              onlineData?.feedData?.summarySnippet ||
              onlineData?.summary ||
              "No summary",
            articleDate: articleDate,
            publication: onlineData?.publicationInfo?.name || "N/A",
            data: onlineData,
          });
        }
      } else {
        // Search both print and online in parallel to identify the type
        const printParams = {
          systemArticleIds: searchIdentifier,
        };
        const onlineParams = {
          socialFeedIds: searchIdentifier,
        };

        const [printResponse, onlineResponse] = await Promise.all([
          getQc1TableDataOrCompanyWiseData(printParams, false),
          getQc1OnlineTableDataOrCompanyWiseData(onlineParams, false),
        ]);

        // Check print results
        if (
          printResponse?.data?.responseData?.statusCode === 1 &&
          printResponse?.data?.responseData?.data?.length > 0
        ) {
          const printData = printResponse.data.responseData.data[0];
          // articleId from API is actually the system article ID
          const systemArticleId = printData.articleId || searchIdentifier;

          // Format article date
          let articleDate = "";
          if (printData?.articleInfo?.articleDate) {
            try {
              articleDate = format(
                new Date(printData.articleInfo.articleDate),
                "yyyy-MM-dd HH:mm"
              );
            } catch (e) {
              articleDate = printData.articleInfo.articleDate;
            }
          }

          foundResults.push({
            type: "print",
            id: systemArticleId,
            headline:
              printData?.articleData?.headlines ||
              printData?.headlines ||
              "No headline",
            summary:
              printData?.articleData?.summary ||
              printData?.summary ||
              "No summary",
            articleDate: articleDate,
            publication: printData?.publicationInfo?.name || "N/A",
            data: printData,
          });
        }

        // Check online results
        if (
          onlineResponse?.data?.responseData?.statusCode === 1 &&
          onlineResponse?.data?.responseData?.data?.length > 0
        ) {
          const onlineData = onlineResponse.data.responseData.data[0];

          // Format article date
          const articleDate = onlineData?.feedData?.feedDateTime
            ? formatMediaDate(onlineData.feedData.feedDateTime, "online")
            : "";

          foundResults.push({
            type: "online",
            id: onlineData.socialFeedId || searchIdentifier,
            headline:
              onlineData?.feedData?.headlineSnippet ||
              onlineData?.headline ||
              "No headline",
            summary:
              onlineData?.feedData?.summarySnippet ||
              onlineData?.summary ||
              "No summary",
            articleDate: articleDate,
            publication: onlineData?.publicationInfo?.name || "N/A",
            data: onlineData,
          });
        }
      }

      if (foundResults.length > 0) {
        setResults(foundResults);
        if (foundResults.length === 1) {
          const resultTypeLabel =
            foundResults[0].type === "print" ? "Article" : "Social Feed";
          snack.success(`Found ${resultTypeLabel}`);
        } else {
          snack.success("Found both Article and Social Feed with same ID");
        }
      } else {
        const errorMessage =
          searchType === "link"
            ? "No social feed found for the provided link"
            : "No article or social feed found with the provided ID";
        setError(errorMessage);
        snack.error(errorMessage);
      }
    } catch (err) {
      const errorMessage =
        err?.response?.data?.message || err?.message || "Error while searching";
      setError(errorMessage);
      snack.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [searchIdentifier, searchType]);

  const handleClose = useCallback(() => {
    setSearchValue("");
    setResults([]);
    setError(null);
    onClose();
  }, [onClose]);

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading && searchIdentifier) {
      handleSearch();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={Slide}
      TransitionProps={{ direction: "down" }}
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: (theme) =>
            theme.palette.mode === "dark"
              ? "0 12px 48px rgba(0, 0, 0, 0.6)"
              : "0 12px 48px rgba(0, 0, 0, 0.25)",
          border: (theme) =>
            `1px solid ${
              theme.palette.mode === "dark"
                ? alpha(theme.palette.divider, 0.1)
                : alpha(theme.palette.divider, 0.2)
            }`,
          overflow: "hidden",
        },
      }}
      BackdropProps={{
        sx: {
          backdropFilter: "blur(8px)",
          backgroundColor: (theme) =>
            alpha(
              theme.palette.mode === "dark" ? theme.palette.background.default : theme.palette.background.paper,
              theme.palette.mode === "dark" ? 0.2 : 0.3
            ),
          transition: "all 0.3s ease",
        },
      }}
    >
      <DialogContent
        sx={{
          p: 4,
          background: (theme) =>
            theme.palette.mode === "dark"
              ? `linear-gradient(135deg, ${alpha(
                  theme.palette.background.paper,
                  0.95
                )} 0%, ${alpha(theme.palette.background.paper, 0.98)} 100%)`
              : `linear-gradient(135deg, ${alpha(
                  theme.palette.background.paper,
                  0.98
                )} 0%, ${alpha(theme.palette.background.paper, 1)} 100%)`,
        }}
      >
        <Fade in={open} timeout={300}>
          <Box>
            <Box sx={{ mb: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    background: (theme) =>
                      `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                    boxShadow: (theme) =>
                      `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                  }}
                >
                  <SearchIcon sx={{ color: BACKGROUND_COLORS.white, fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      background: (theme) =>
                        theme.palette.mode === "dark"
                          ? `linear-gradient(135deg, ${
                              theme.palette.text.primary
                            } 0%, ${alpha(
                              theme.palette.text.primary,
                              0.8
                            )} 100%)`
                          : `linear-gradient(135deg, ${
                              theme.palette.text.primary
                            } 0%, ${alpha(
                              theme.palette.text.primary,
                              0.7
                            )} 100%)`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                    }}
                  >
                    Global Search
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    Search for an article or social feed by ID OR link
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                placeholder="Enter Article ID, Social Feed ID, or Link"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyPress={handleKeyPress}
                autoFocus
                size="medium"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        sx={{
                          color: (theme) =>
                            theme.palette.mode === "dark"
                              ? theme.palette.text.secondary
                              : theme.palette.text.primary,
                        }}
                      />
                    </InputAdornment>
                  ),
                  endAdornment: searchValue && (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        size="small"
                        onClick={() => setSearchValue("")}
                        sx={{
                          transition: "all 0.2s ease",
                          "&:hover": {
                            transform: "scale(1.1)",
                            bgcolor: (theme) =>
                              alpha(theme.palette.error.main, 0.1),
                          },
                        }}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    fontSize: "1rem",
                    transition: "all 0.3s ease",
                    bgcolor: (theme) =>
                      theme.palette.mode === "dark"
                        ? alpha(theme.palette.background.paper, 0.5)
                        : alpha(theme.palette.background.paper, 0.8),
                    "&:hover": {
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.background.paper, 0.7)
                          : alpha(theme.palette.background.paper, 0.95),
                    },
                    "&.Mui-focused": {
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.background.paper, 0.8)
                          : theme.palette.background.paper,
                      boxShadow: (theme) =>
                        `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
                    },
                  },
                }}
              />
            </Box>

            <Box
              sx={{ display: "flex", gap: 1.5, mb: 3, alignItems: "center" }}
            >
              <Box sx={{ flexGrow: 1 }} />
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                {searchIdentifier && (
                  <Chip
                    label={`${
                      searchType === "link" ? "Link" : "ID"
                    }: ${searchIdentifier}`}
                    size="small"
                    sx={{
                      bgcolor: (theme) =>
                        alpha(theme.palette.primary.main, 0.1),
                      color: "primary.main",
                      fontWeight: 600,
                      animation: "fadeIn 0.3s ease",
                      "@keyframes fadeIn": {
                        from: { opacity: 0, transform: "translateY(-10px)" },
                        to: { opacity: 1, transform: "translateY(0)" },
                      },
                    }}
                  />
                )}
                <IconButton
                  onClick={handleSearch}
                  disabled={!searchIdentifier || loading}
                  sx={{
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    boxShadow: (theme) =>
                      `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                    "&:hover": {
                      bgcolor: "primary.dark",
                      transform: "translateY(-2px) scale(1.05)",
                      boxShadow: (theme) =>
                        `0 8px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                    },
                    "&:active": {
                      transform: "translateY(0) scale(0.98)",
                    },
                    "&.Mui-disabled": {
                      bgcolor: (theme) =>
                        alpha(theme.palette.action.disabledBackground, 0.5),
                      boxShadow: "none",
                    },
                  }}
                >
                  {loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    <SearchIcon />
                  )}
                </IconButton>
              </Box>
            </Box>

            <Fade in={!!error} timeout={300}>
              <Box>
                {error && (
                  <Alert
                    severity="error"
                    sx={{
                      mb: 2,
                      borderRadius: 2,
                      animation: "slideDown 0.3s ease",
                      "@keyframes slideDown": {
                        from: {
                          opacity: 0,
                          transform: "translateY(-10px)",
                        },
                        to: {
                          opacity: 1,
                          transform: "translateY(0)",
                        },
                      },
                    }}
                  >
                    {error}
                  </Alert>
                )}
              </Box>
            </Fade>

            <Slide direction="up" in={results.length > 0} timeout={400}>
              <Box>
                {results.length > 0 && (
                  <Paper
                    elevation={0}
                    sx={{
                      border: (theme) =>
                        `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      borderRadius: 3,
                      overflow: "hidden",
                      background: (theme) =>
                        theme.palette.mode === "dark"
                          ? alpha(theme.palette.background.paper, 0.5)
                          : alpha(theme.palette.background.paper, 0.8),
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <List disablePadding>
                      {results.map((result, index) => (
                        <Box key={`${result.type}-${result.id}`}>
                          {index > 0 && (
                            <Divider
                              sx={{
                                borderColor: (theme) =>
                                  alpha(theme.palette.divider, 0.1),
                              }}
                            />
                          )}
                          <ListItem
                            sx={{
                              p: 2.5,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2.5,
                                width: "100%",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: 56,
                                  height: 56,
                                  borderRadius: 2.5,
                                  background: (theme) =>
                                    result.type === "print"
                                      ? `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
                                      : `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                                  color: BACKGROUND_COLORS.white,
                                  boxShadow: (theme) =>
                                    `0 4px 12px ${alpha(
                                      result.type === "print"
                                        ? theme.palette.primary.main
                                        : theme.palette.secondary.main,
                                      0.3
                                    )}`,
                                  transition: "all 0.3s ease",
                                  "&:hover": {
                                    transform: "scale(1.1) rotate(5deg)",
                                  },
                                }}
                              >
                                {result.type === "print" ? (
                                  <ArticleIcon sx={{ fontSize: 28 }} />
                                ) : (
                                  <LanguageIcon sx={{ fontSize: 28 }} />
                                )}
                              </Box>
                              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1,
                                    mb: 0.5,
                                  }}
                                >
                                  <Chip
                                    label={
                                      result.type === "print"
                                        ? "Article"
                                        : "Social Feed"
                                    }
                                    size="small"
                                    sx={{
                                      bgcolor: (theme) =>
                                        alpha(
                                          result.type === "print"
                                            ? theme.palette.primary.main
                                            : theme.palette.secondary.main,
                                          0.15
                                        ),
                                      color: (theme) =>
                                        result.type === "print"
                                          ? theme.palette.primary.main
                                          : theme.palette.secondary.main,
                                      fontWeight: 600,
                                      fontSize: "0.7rem",
                                      height: 20,
                                    }}
                                  />
                                  <Typography
                                    variant="subtitle1"
                                    sx={{
                                      fontWeight: 700,
                                      fontFamily: "monospace",
                                      fontSize: "0.95rem",
                                    }}
                                  >
                                    {result.id}
                                  </Typography>
                                </Box>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontWeight: 600,
                                    mb: 0.5,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 1,
                                    WebkitBoxOrient: "vertical",
                                  }}
                                >
                                  {result.headline}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    fontSize: "0.8rem",
                                    lineHeight: 1.4,
                                    mb: 1,
                                  }}
                                >
                                  {result.summary}
                                </Typography>
                                <Stack
                                  direction="row"
                                  spacing={1.5}
                                  sx={{ flexWrap: "wrap", gap: 1 }}
                                >
                                  {result.articleDate && (
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 0.5,
                                      }}
                                    >
                                      <CalendarTodayIcon
                                        sx={{
                                          fontSize: 14,
                                          color: "text.secondary",
                                        }}
                                      />
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                          fontSize: "0.75rem",
                                          fontWeight: 500,
                                        }}
                                      >
                                        {result.articleDate}
                                      </Typography>
                                    </Box>
                                  )}
                                  {result.publication && (
                                    <Box
                                      sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 0.5,
                                      }}
                                    >
                                      <NewspaperIcon
                                        sx={{
                                          fontSize: 14,
                                          color: "text.secondary",
                                        }}
                                      />
                                      <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                          fontSize: "0.75rem",
                                          fontWeight: 500,
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          whiteSpace: "nowrap",
                                          maxWidth: 200,
                                        }}
                                      >
                                        {result.publication}
                                      </Typography>
                                    </Box>
                                  )}
                                </Stack>
                              </Box>
                            </Box>
                          </ListItem>
                        </Box>
                      ))}
                    </List>
                  </Paper>
                )}
              </Box>
            </Slide>
          </Box>
        </Fade>
      </DialogContent>
    </Dialog>
  );
};

GlobalSearchModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default GlobalSearchModal;
