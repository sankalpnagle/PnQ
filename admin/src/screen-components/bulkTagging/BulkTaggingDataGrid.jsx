import { useMemo } from "react";
import PropTypes from "prop-types";
import { Tooltip, Typography, Paper, Box } from "@mui/material";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";

const BulkTaggingDataGrid = ({
  articles,
  mediaType,
  loading,
  onSelectionChange,
  selectedRows,
  onRefresh,
}) => {
  const rows = useMemo(() => {
    return articles.map((article, index) => {
      const articleId =
        mediaType === "print"
          ? article.articleId || article.main_id || article.mainId
          : null;
      const socialFeedId = mediaType === "online" ? article.socialFeedId : null;
      const id = articleId || socialFeedId || index;

      const headline =
        mediaType === "print"
          ? article?.articleData?.headlines ||
            article?.headlines ||
            article?.headline ||
            ""
          : article?.feedData?.headlineSnippet ||
            article?.headline ||
            article?.headlines ||
            "";

      const summary =
        mediaType === "print"
          ? article?.articleData?.summary || article?.summary || ""
          : article?.feedData?.summarySnippet || article?.summary || "";

      return {
        id: id || index,
        articleId: articleId || undefined,
        socialFeedId: socialFeedId || undefined,
        headline,
        summary,
        rawData: article,
      };
    });
  }, [articles, mediaType]);

  const columns = useMemo(() => {
    return [
      {
        field: mediaType === "print" ? "articleId" : "socialFeedId",
        headerName: mediaType === "print" ? "Article ID" : "Social Feed ID",
        minWidth: 120,
        flex: 0.2,
        renderCell: (params) => (
          <Typography
            variant="body2"
            sx={{
              fontFamily: "monospace",
              fontWeight: 600,
              fontSize: "0.875rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {params.value}
          </Typography>
        ),
      },
      {
        field: "headline",
        headerName: "Headline",
        minWidth: 200,
        flex: 0.9,
        renderCell: (params) => (
          <Tooltip title={params.value || ""}>
            <Typography
              variant="body2"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                fontSize: "0.875rem",
                lineHeight: 1.4,
                whiteSpace: "normal",
                wordWrap: "break-word",
                fontWeight: 800,
              }}
            >
              {params.value || "—"}
            </Typography>
          </Tooltip>
        ),
      },
      {
        field: "summary",
        headerName: "Summary",
        minWidth: 200,
        flex: 2,
        renderCell: (params) => (
          <Tooltip title={params.value || ""}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                fontSize: "0.875rem",
                lineHeight: 1.4,
                whiteSpace: "normal",
                wordWrap: "break-word",
              }}
            >
              {params.value || "—"}
            </Typography>
          </Tooltip>
        ),
      },
    ];
  }, [mediaType]);

  const handleSelectionModelChange = (newSelection) => {
    const selectedArticles = rows.filter((row) =>
      newSelection.includes(row.id)
    );
    onSelectionChange(selectedArticles);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 1.5,
        border: 1,
        borderColor: "divider",
        overflow: "hidden",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          height: "70vh",
          width: "100%",
          maxWidth: "100%",
          boxSizing: "border-box",
        }}
      >
        <BaseDataGrid
          rows={rows}
          columns={columns}
          checkboxSelection
          rowSelectionModel={selectedRows.map((row) => row.id)}
          onRowSelectionModelChange={handleSelectionModelChange}
          loading={loading}
          density="compact"
          slots={{
            toolbar: BaseToolbar,
          }}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 25 },
            },
          }}
          pageSizeOptions={[10, 25, 50, 100]}
          getRowHeight={() => "auto"}
          sx={{
            width: "100%",
            maxWidth: "100%",
            "& .MuiDataGrid-cell": {
              py: 0.5,
              lineHeight: 1.4,
            },
            "& .MuiDataGrid-row": {
              maxHeight: "none !important",
            },
            "& .MuiDataGrid-main": {
              width: "100%",
              maxWidth: "100%",
            },
            "& .MuiDataGrid-container--top": {
              width: "100%",
              maxWidth: "100%",
            },
            "& .MuiDataGrid-container--bottom": {
              width: "100%",
              maxWidth: "100%",
            },
          }}
        />
      </Box>
    </Paper>
  );
};

BulkTaggingDataGrid.propTypes = {
  articles: PropTypes.arrayOf(PropTypes.object).isRequired,
  mediaType: PropTypes.oneOf(["print", "online"]).isRequired,
  loading: PropTypes.bool,
  onSelectionChange: PropTypes.func.isRequired,
  selectedRows: PropTypes.arrayOf(PropTypes.object),
  onRefresh: PropTypes.func,
};

export default BulkTaggingDataGrid;
