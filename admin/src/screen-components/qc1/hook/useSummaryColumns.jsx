import { Box, Chip, Link, Typography, useTheme } from "@mui/material";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import { EditTextarea } from "../../../@core/EditTextAreaCommon";
import { alpha } from "@mui/system";

const useSummaryColumns = () => {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;

  // Enhanced column definitions with beautiful styling
  const BASE_COLUMNS = [
    {
      field: "companyName",
      headerName: "Company Name",
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor:
                params.value === "PEPSICO" ? "#e91e63" : "#2196f3",
            }}
          />
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              fontSize: "0.875rem",
            }}
          >
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: "articleId",
      headerName: "Article ID",
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            backgroundColor: alpha(primaryColor, 0.1),
            color: "primary.main",
            fontWeight: 600,
            fontSize: "0.75rem",
            height: 24,
          }}
        />
      ),
    },
    {
      field: "link",
      headerName: "Link",
      width: 120,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            color: "primary.main",
            textDecoration: "underline",
            cursor: "pointer",
            fontSize: "0.875rem",
            "&:hover": {
              color: "primary.dark",
            },
          }}
        >
          <Link
            to={
              params.row.mediaType === "print"
                ? `/articleView/download-file/${params.value || ""}`
                : params.value
            }
            target="_blank"
            rel="noreferrer"
          >
            link
          </Link>
        </Typography>
      ),
    },
    {
      field: "summary",
      headerName: "Summary",
      editable: true,
      width: 500,
      renderEditCell: (params) => <EditTextarea {...params} />,
      renderCell: (params) => (
        <Box
          sx={{
            whiteSpace: "pre-wrap",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            color: "text.secondary",
            maxHeight: 100,
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
          }}
        >
          {params.value}
        </Box>
      ),
    },
    {
      field: "headline",
      headerName: "Headline",
      width: 300,
      editable: true,
      renderEditCell: (params) => <EditTextarea {...params} />,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            color: "text.primary",
            fontSize: "0.875rem",
            lineHeight: 1.4,
          }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "journalist",
      headerName: "Journalist",
      width: 150,
      editable: true,
      renderEditCell: (params) => <EditTextarea {...params} />,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              backgroundColor: alpha(primaryColor, 0.1),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "primary.main",
            }}
          >
            {params?.value
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </Box>
          <Typography
            variant="body2"
            sx={{
              fontSize: "0.875rem",
              color: "text.secondary",
            }}
          >
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: "articleDate",
      headerName: "Article Date",
      width: 150,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            color: "text.primary",
            fontSize: "0.875rem",
            lineHeight: 1.4,
            whiteSpace: "nowrap",
          }}
        >
          {formatMediaDate(params.value, "print")}
        </Typography>
      ),
    },
  ];
  return { BASE_COLUMNS };
};

export default useSummaryColumns;
