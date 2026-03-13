import PropTypes from "prop-types";
import { Box, Chip, Typography, Tooltip } from "@mui/material";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { Download } from "@mui/icons-material";
import ColumnSelector from "./ColumnSelector";
import { useState } from "react";
import EventIcon from "@mui/icons-material/Event";
import BusinessIcon from "@mui/icons-material/Business";
import DescriptionIcon from "@mui/icons-material/Description";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import PublicIcon from "@mui/icons-material/Public";
import PaidIcon from "@mui/icons-material/Paid";
import GroupIcon from "@mui/icons-material/Group";
import LinkIcon from "@mui/icons-material/Link";
import TitleIcon from "@mui/icons-material/Title";
import ArticleIcon from "@mui/icons-material/Article";
import LanguageIcon from "@mui/icons-material/Language";
import PersonIcon from "@mui/icons-material/Person";
// import MoodIcon from "@mui/icons-material/Mood";
// import CategoryIcon from "@mui/icons-material/Category";
// import VisibilityIcon from "@mui/icons-material/Visibility";
// import MapIcon from "@mui/icons-material/Map";
// import TrendingUpIcon from "@mui/icons-material/TrendingUp";
// import BarChartIcon from "@mui/icons-material/BarChart";

const printCols = [
  {
    field: "articleDate",
    headerName: "Article Date",
    width: 140,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <EventIcon fontSize="small" color="action" />
        <Typography variant="body2">
          {new Date(params.value).toLocaleDateString("en-GB")}
        </Typography>
      </Box>
    ),
  },
  {
    field: "companyTag",
    headerName: "Company Names",
    flex: 1,
    minWidth: 200,
    renderCell: (params) => (
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
        {params.value?.map((company) => (
          <Chip
            key={company.id}
            label={company.name}
            size="small"
            icon={<BusinessIcon fontSize="small" />}
            sx={{
              bgcolor: "primary.light",
              color: "primary.dark",
              fontWeight: 500,
            }}
          />
        ))}
      </Box>
    ),
  },
  {
    field: "headline",
    headerName: "Headline",
    flex: 1,
    minWidth: 250,
    renderCell: (params) => (
      <Tooltip title={params.value} arrow>
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}
        >
          <DescriptionIcon fontSize="small" color="action" />
          <Typography
            variant="body2"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontWeight: 500,
            }}
          >
            {params.value}
          </Typography>
        </Box>
      </Tooltip>
    ),
  },
  {
    field: "space",
    headerName: "Space",
    width: 120,
    renderCell: (params) => (
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {params.value?.toLocaleString()} sq.cm
      </Typography>
    ),
  },
  {
    field: "publication",
    headerName: "Publication",
    width: 160,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <PublicIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "articleMonth",
    headerName: "Article Month",
    width: 140,
  },
  {
    field: "pageNumber",
    headerName: "Page",
    width: 90,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "publicationCity",
    headerName: "Publication City",
    width: 140,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <LocationCityIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "region",
    headerName: "Region",
    width: 120,
  },
  {
    field: "adRates",
    headerName: "Ad Rates",
    width: 120,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {/* <PaidIcon fontSize="small" color="action" /> */}
        <Typography variant="body2">
          {params.value?.toLocaleString()}
        </Typography>
      </Box>
    ),
  },
  {
    field: "adValue",
    headerName: "Ad Value",
    width: 120,
    renderCell: (params) => (
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {params.value?.toLocaleString()}
      </Typography>
    ),
  },
  {
    field: "publicationGroupName",
    headerName: "Publication Group",
    width: 180,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <GroupIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "circulation",
    headerName: "Circulation",
    width: 130,
    renderCell: (params) => (
      <Typography variant="body2">{params.value?.toLocaleString()}</Typography>
    ),
  },
];
const onlineColumns = [
  {
    field: "articleDate",
    headerName: "Article Date",
    width: 140,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <EventIcon fontSize="small" color="action" />
        <Typography variant="body2">
          {new Date(params.value).toLocaleDateString("en-GB")}
        </Typography>
      </Box>
    ),
  },
  {
    field: "url",
    headerName: "URL",
    width: 200,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <LinkIcon fontSize="small" color="action" />
        <Typography
          variant="body2"
          component="a"
          href={params.value}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ color: "primary.main", textDecoration: "none" }}
        >
          Open Link
        </Typography>
      </Box>
    ),
  },
  {
    field: "headlines",
    headerName: "Headlines",
    width: 200,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <TitleIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "companyTag",
    headerName: "Company Names",
    flex: 1,
    minWidth: 200,
    renderCell: (params) => (
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
        {params.value?.map((company) => (
          <Chip
            key={company.id}
            label={company.name}
            size="small"
            icon={<BusinessIcon fontSize="small" />}
            sx={{
              bgcolor: "primary.light",
              color: "primary.dark",
              fontWeight: 500,
            }}
          />
        ))}
      </Box>
    ),
  },
  {
    field: "summary",
    headerName: "Summary",
    width: 250,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <DescriptionIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "text",
    headerName: "Text",
    width: 300,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <ArticleIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "publication",
    headerName: "Publication",
    width: 200,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <LanguageIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "language",
    headerName: "Language",
    width: 140,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <LanguageIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  {
    field: "journalist",
    headerName: "Journalist Name",
    width: 200,
    renderCell: (params) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <PersonIcon fontSize="small" color="action" />
        <Typography variant="body2">{params.value}</Typography>
      </Box>
    ),
  },
  // {
  //   field: "sentiment",
  //   headerName: "Sentiment",
  //   width: 140,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <MoodIcon fontSize="small" color="action" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "sourceType",
  //   headerName: "Source Type",
  //   width: 160,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <CategoryIcon fontSize="small" color="action" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "urlViews",
  //   headerName: "URL Views",
  //   width: 160,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <VisibilityIcon fontSize="small" color="action" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "city",
  //   headerName: "City",
  //   width: 160,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <LocationCityIcon fontSize="small" color="action" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "state",
  //   headerName: "State",
  //   width: 160,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <MapIcon fontSize="small" color="action" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "country",
  //   headerName: "Country",
  //   width: 160,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <PublicIcon fontSize="small" color="action" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "reach",
  //   headerName: "Reach",
  //   width: 160,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <TrendingUpIcon fontSize="small" color="success" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
  // {
  //   field: "engagement",
  //   headerName: "Engagement",
  //   width: 180,
  //   renderCell: (params) => (
  //     <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
  //       <BarChartIcon fontSize="small" color="primary" />
  //       <Typography variant="body2">{params.value}</Typography>
  //     </Box>
  //   ),
  // },
];

const DataGrid = ({ data, loading, media }) => {
  const [open, setOpen] = useState(false);
  const rows = data?.map((r, i) => ({ id: i, ...r }));

  const handleExport = () => {
    setOpen(!open);
  };
  const extraActions = [
    {
      label: "Export",
      tooltip: "Export",
      icon: <Download fontSize="small" />,
      onClick: () => handleExport(),
    },
  ];

  return (
    <>
      <Box sx={{ height: 600, width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={media === "print" ? printCols : onlineColumns}
          density="compact"
          loading={loading}
          slots={{
            toolbar: BaseToolbar,
          }}
          slotProps={{
            toolbar: { showExport: false, extraActions },
          }}
        />
      </Box>
      <ColumnSelector
        open={open}
        onClose={() => setOpen(false)}
        rows={rows}
        media={media}
      />
    </>
  );
};

DataGrid.propTypes = {
  data: PropTypes.array,
  loading: PropTypes.bool,
  media: PropTypes.string,
};
export default DataGrid;
