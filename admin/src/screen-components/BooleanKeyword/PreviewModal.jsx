import { useEffect, useState, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Paper,
  IconButton,
  Typography,
  Chip,
  CircularProgress,
  Tooltip,
  TextField,
  Button,
} from "@mui/material";
import { useApiQuery } from "../../hooks/useApiQuery";
import { getBooleanPreview } from "../../api/keywordBoolean/elasticBoolean";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import VisibilityIcon from "@mui/icons-material/Visibility";
import SearchIcon from "@mui/icons-material/Search";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import { formatMediaDate } from "../../utils/formatMediaDate";
import { BACKGROUND_COLORS } from "../../constants/colors";

const PreviewModal = ({ open, handleClose, query }) => {
  const [recordLimit, setRecordLimit] = useState(50);
  const [shouldFetch, setShouldFetch] = useState(false);
  // Compact columns for DataGrid with theme colors
  const columns = [
    {
      field: "type",
      headerName: "Type",
      width: 100,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Chip
          label={params.value === "printarticle" ? "Print" : "Social"}
          size="small"
          variant="outlined"
          sx={{
            fontWeight: 500,
            textTransform: "uppercase",
          }}
        />
      ),
    },
    {
      field: "date",
      headerName: "Date",
      width: 100,
      headerAlign: "center",
      align: "center",
    },
    {
      field: "headline",
      headerName: "Headline",
      width: 500,
      renderCell: (params) => (
        <Tooltip title={params.value || "No headline available"}>
          <div
            style={{
              whiteSpace: "normal",
              wordWrap: "break-word",
              maxHeight: "3em",
              overflow: "hidden",
              lineHeight: "1.4",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 2,
              color: "text.primary",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            {params.value || "No headline available"}
          </div>
        </Tooltip>
      ),
    },
    {
      field: "summary",
      headerName: "Summary",
      width: 700,
      renderCell: (params) => (
        <Tooltip title={params.value || "No summary available"}>
          <div
            style={{
              whiteSpace: "normal",
              wordWrap: "break-word",
              maxHeight: "4.5em",
              overflow: "hidden",
              lineHeight: "1.4",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 3,
              color: "text.secondary",
              fontSize: "0.875rem",
            }}
          >
            {params.value || "No summary available"}
          </div>
        </Tooltip>
      ),
    },
    {
      field: "link",
      headerName: "View",
      width: 120,
      sortable: false,
      filterable: false,
      headerAlign: "center",
      align: "center",
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton
            size="small"
            component="a"
            href={params.row.link}
            target="_blank"
            rel="noreferrer"
            sx={{
              backgroundColor: "primary.main",
              color: BACKGROUND_COLORS.white,
              borderRadius: "8px",
              width: "32px",
              height: "32px",
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "primary.dark",
                transform: "scale(1.05)",
              },
            }}
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  // Memoize params to keep queryKey stable and avoid refetch loops
  const queryParams = useMemo(
    () => ({
      query: query?.query || "",
      limit: Number(recordLimit) || 1,
      include_content: true,
    }),
    [query?.query, recordLimit]
  );

  // Use useApiQuery for data fetching
  const { data: queryData, isLoading } = useApiQuery({
    key: "booleanPreview",
    apiFn: getBooleanPreview,
    params: queryParams,
    enabled: open && !!query?.query && shouldFetch,
    options: {
      retry: 0,
      staleTime: 0,
      gcTime: 0,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      keepPreviousData: false,
    },
  });

  // Process the response data
  const processedData =
    queryData && queryData.success
      ? (() => {
          const totalMatches = queryData.total_matches || 0;
          const allArticles = [];

          if (queryData.index_results) {
            Object.keys(queryData.index_results).forEach((indexName) => {
              const indexData = queryData.index_results[indexName];
              if (indexData.articles && Array.isArray(indexData.articles)) {
                const articlesWithIndex = indexData.articles.map((article) => ({
                  ...article,
                  _index: indexName,
                  type:
                    indexName === "printarticleindex"
                      ? "printarticle"
                      : "socialfeed",
                }));
                allArticles.push(...articlesWithIndex);
              }
            });
          }

          return { articles: allArticles, totalMatches };
        })()
      : { articles: [], totalMatches: 0 };

  // Auto-fetch when modal opens
  useEffect(() => {
    if (open && query?.query) {
      setShouldFetch(true);
    }
  }, [open, query?.query]);

  // Reset shouldFetch after each successful fetch
  useEffect(() => {
    if (queryData && queryData.success) {
      setShouldFetch(false);
    }
  }, [queryData]);

  // Handle search button click
  const handleSearch = useCallback(() => {
    if (query?.query && recordLimit > 0) {
      setShouldFetch(true);
    }
  }, [query?.query, recordLimit]);

  const rows = processedData.articles.map((item, index) => ({
    id: item.id || index,
    type: item.type || "unknown",
    link: item.id
      ? item.type === "printarticle"
        ? `https://adminapi.pnq.co.in/readArticleFile?articleId=${item.id}&fileType=pdf`
        : item.links
      : "#",
    articleId: item.id,
    headline: item.headlines || "No headline available",
    summary: item.summary || "No summary available",
    date:
      formatMediaDate(item.articleDate, "print") ||
      formatMediaDate(item.feedDate, "print"),
  }));

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      size="xxl"
      height="100vh"
      title="Boolean Query Preview"
      showCloseIcon={true}
      extraHeaderContent={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Chip
            icon={<SearchIcon />}
            label={`${processedData.totalMatches} Total`}
            color="primary"
            variant="outlined"
            size="small"
          />
          <Chip
            label={`${
              processedData.articles.filter((a) => a.type === "printarticle")
                .length
            } Print`}
            color="primary"
            variant="filled"
            size="small"
          />
          <Chip
            label={`${
              processedData.articles.filter((a) => a.type === "socialfeed")
                .length
            } Social`}
            color="secondary"
            variant="filled"
            size="small"
          />

          {/* Record Limit Controls */}
          <TextField
            type="number"
            value={recordLimit}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "") {
                setRecordLimit("");
                return;
              }
              const num = Number(val);
              if (!Number.isNaN(num)) {
                setRecordLimit(num);
              }
            }}
            onBlur={() => {
              const num = Number(recordLimit);
              if (Number.isNaN(num) || num < 1) {
                setRecordLimit(1);
              } else if (num > 250) {
                setRecordLimit(250);
              }
            }}
            size="small"
            sx={{
              width: 60,
              "& .MuiInputBase-root": {
                height: 24,
                fontSize: "0.75rem",
              },
              "& .MuiInputBase-input": {
                padding: "4px 8px",
                textAlign: "center",
              },
            }}
            inputProps={{ min: 1, max: 250, step: 1 }}
            placeholder="50"
          />
          <Button
            variant="contained"
            size="small"
            onClick={handleSearch}
            disabled={!query?.query || recordLimit < 1}
            startIcon={<SearchIcon />}
            sx={{
              minWidth: 80,
              height: 24,
              fontSize: "0.75rem",
              padding: "2px 8px",
              "& .MuiButton-startIcon": {
                marginRight: "4px",
              },
              "& .MuiButton-startIcon > *:first-of-type": {
                fontSize: "0.875rem",
              },
            }}
          >
            Search
          </Button>

          {isLoading && <CircularProgress size={16} />}
        </Box>
      }
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          gap: 1,
        }}
      >
        {/* Query Info Section */}
        <Paper
          elevation={1}
          sx={{
            p: 1,
            backgroundColor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "4px",
          }}
        >
          <Box
            sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}
          >
            <SearchIcon color="primary" fontSize="small" />
            <Typography
              variant="caption"
              color="primary.main"
              sx={{ fontWeight: 600 }}
            >
              Query Preview
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "monospace",
              wordBreak: "break-all",
              color: "text.primary",
              backgroundColor: "grey.50",
              p: 0.5,
              borderRadius: "2px",
              border: "1px solid",
              borderColor: "grey.300",
              fontSize: "0.75rem",
            }}
          >
            {query?.query || "No query provided"}
          </Typography>
        </Paper>

        {/* Results Section */}
        <Box height={"80vh"}>
          <BaseDataGrid
            rows={rows}
            columns={columns}
            loading={isLoading}
            density="compact"
            slots={{ toolbar: BaseToolbar }}
            slotProps={{
              toolbar: {
                extraActions: [], // Add custom export buttons here based on permissions
              },
            }}
            exportFilename="boolean-preview"
            disableExport={false} // Set to true to hide default export button
            autoHeight={false}
            getRowHeight={() => 80}
          />
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

PreviewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  query: PropTypes.object,
};
export default PreviewModal;
