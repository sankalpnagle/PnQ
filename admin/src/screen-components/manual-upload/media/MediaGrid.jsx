import PropTypes from "prop-types";
import { Box, Chip, Typography } from "@mui/material";
import SaveAsIcon from "@mui/icons-material/SaveAs";
// component imports
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { useEffect, useState } from "react";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { snack } from "../../../@core/providers/SnackProvider";
import { uploadTVArticles } from "../../../api/manualUpload/mediaUpload";
import useDropdowns from "../../../hooks/useDropdowns";

// --- Column Definitions ---
const columns = [
  {
    field: "Channel",
    headerName: "Channel",
    flex: 1.1,
    renderCell: (params) => (
      <Typography fontWeight={600} color="primary">
        {params.value}
      </Typography>
    ),
  },
  {
    field: "Headline",
    headerName: "Headline",
    flex: 1.2,
    renderCell: (params) => (
      <Typography variant="body2">{params.value}</Typography>
    ),
  },
  {
    field: "CompanyIdsCommaSeparated",
    headerName: "Company IDs",
    flex: 1.2,
    renderCell: (params) => (
      <Chip label={params.value} color="info" variant="outlined" size="small" />
    ),
  },
  {
    field: "Runs",
    headerName: "Runs",
    width: 90,
    align: "center",
    headerAlign: "center",
    renderCell: (params) => (
      <Chip
        label={params.value}
        color="success"
        size="small"
        sx={{ fontWeight: "bold" }}
      />
    ),
  },
  {
    field: "Duration",
    headerName: "Duration",
    width: 110,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "Summary",
    headerName: "Summary",
    flex: 1.2,
    renderCell: (params) => (
      <Typography variant="body2" color="text.secondary">
        {params.value}
      </Typography>
    ),
  },
  {
    field: "Journalist",
    headerName: "Journalist",
    flex: 1,
    renderCell: (params) =>
      params.value && params.value !== "NA" ? (
        <Chip label={params.value} color="secondary" size="small" />
      ) : (
        <Typography variant="caption" color="text.disabled">
          N/A
        </Typography>
      ),
  },
  {
    field: "telecastTime",
    headerName: "Telecast Time",
    width: 160,
  },
  {
    field: "ArticleDate",
    headerName: "Article Date",
    width: 160,
    // valueFormatter: (params) => format(new Date(params.value), "dd MMM yyyy"),
  },
  {
    field: "Total",
    headerName: "Total",
    width: 100,
    align: "center",
    headerAlign: "center",
  },
  {
    field: "Personality",
    headerName: "Personality",
    width: 140,
  },
  {
    field: "Description",
    headerName: "Description",
    flex: 1,
  },
];

const MediaGrid = ({ data = [] }) => {
  const [rowSelectionModel, setRowSelectionModel] = useState([]);

  const { companyArray } = useDropdowns();

  const pushMutation = useApiMutation(uploadTVArticles, {
    onSuccess: (res) => {
      snack.success(`Pushed ${res.count} record(s) successfully!`);
    },
  });
  const handlePushRecords = () => {
    const selectedRows = data.filter((row) =>
      rowSelectionModel.includes(row.id)
    );

    const payload = selectedRows.map((row) => {
      const ids = row.CompanyIdsCommaSeparated
        ? row.CompanyIdsCommaSeparated.split(",").map((id) => id.trim())
        : [];

      const companyMatched = ids
        .map((id) => {
          const match = companyArray.find((c) => c.companyId === id);
          return match
            ? { id: match.companyId, name: match.companyName }
            : null;
        })
        .filter(Boolean);

      return {
        channelName: row.Channel,
        articleDate: row.ArticleDate,
        headline: row.Headline,
        duration: row.Duration,
        total: row.Total ?? null,
        runs: row.Runs ?? null,
        summary: row.Summary ?? null,
        journalist: row.Journalist ?? null,
        personality: row.Personality ?? null,
        description: row.Description ?? null,
        program: row.Program ?? null,
        telecastTime: row.telecastTime ?? null,
        companyMatched,
      };
    });

    pushMutation.mutate(payload);
  };

  const extraActions = [
    {
      label: "Push",
      tooltip: "Save you're data",
      icon: <SaveAsIcon fontSize="small" />,
      onClick: () => handlePushRecords(),
    },
  ];

  useEffect(() => {
    // Select all rows by default
    if (data.length) {
      setRowSelectionModel(data.map((row) => row.id));
    }
  }, [data]);

  return (
    <Box sx={{ height: "80vh" }}>
      <BaseDataGrid
        rows={data}
        columns={columns}
        checkboxSelection
        slots={{ toolbar: BaseToolbar }}
        slotProps={{
          toolbar: {
            extraActions,
          },
        }}
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={(newSelection) =>
          setRowSelectionModel(newSelection)
        }
      />
    </Box>
  );
};

MediaGrid.propTypes = {
  data: PropTypes.array.isRequired,
};
export default MediaGrid;
