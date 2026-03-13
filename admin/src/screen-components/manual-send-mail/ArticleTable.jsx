import {
  Box,
  Chip,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import PropTypes from "prop-types";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { useState } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const filteredArticles = [];

const ArticleTable = ({ clientDetails }) => {
  const theme = useTheme();
  const [copied, setCopied] = useState(false);

  const columns = [
    {
      field: "index",
      headerName: "#",
      width: 60,
      sortable: false,
      renderCell: (params) => (
        <>{params.api.getRowIndexRelativeToVisibleRows(params.id) + 1},</>
      ),
    },
    {
      field: "articleId",
      headerName: "Article ID",
      flex: 1,
      renderCell: (params) => (
        <>
          <Typography variant="caption">{params.value}</Typography>
          <CopyToClipboard text={params.value} onCopy={() => setCopied(true)}>
            <IconButton
              onMouseLeave={() => setCopied(false)}
              color="primary"
              size="small"
            >
              <ContentCopyIcon sx={{ fontSize: "1rem" }} />
            </IconButton>
          </CopyToClipboard>
        </>
      ),
    },
    {
      field: "articleDate",
      headerName: "Date",
      flex: 1,
    },
    {
      field: "headline",
      headerName: "Headline",
      flex: 2,
    },
    {
      field: "tags",
      headerName: "Tags",
      flex: 1,
      sortable: false,
      renderCell: ({ value }) => {
        if (value.includes("Top News")) {
          return (
            <Chip
              label="Top News"
              size="small"
              sx={{
                backgroundColor: theme.palette.success.light,
                color: theme.palette.success.contrastText,
              }}
            />
          );
        }
        return (
          <Tooltip
            title={
              <Box>
                {value.map((tag, idx) => (
                  <Typography key={idx} variant="body2">
                    • {tag}
                  </Typography>
                ))}
              </Box>
            }
            arrow
          >
            <Chip
              label="?"
              size="small"
              sx={{
                backgroundColor: theme.palette.warning.light,
                color: theme.palette.warning.contrastText,
                fontWeight: "bold",
              }}
            />
          </Tooltip>
        );
      },
    },
  ];

  return (
    <Box
      sx={{
        height: 520,
        width: "100%",
        "& .MuiDataGrid-columnHeaders": {
          backgroundColor: theme.palette.primary.light,
          fontWeight: "bold",
        },
      }}
    >
      <BaseDataGrid
        rows={filteredArticles}
        columns={columns}
        getRowId={(row) => row.articleId}
        pagination
        disableColumnFilter
        disableDensitySelector
        slots={{
          toolbar: BaseToolbar,
        }}
      />
    </Box>
  );
};
ArticleTable.propTypes = {
  clientDetails: PropTypes.shape({
    clientId: PropTypes.string,
    clientName: PropTypes.string,
  }).isRequired,
};
export default ArticleTable;
