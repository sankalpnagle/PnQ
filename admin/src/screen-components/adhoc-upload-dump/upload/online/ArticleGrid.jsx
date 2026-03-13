import PropTypes from "prop-types";
import { Box, Link } from "@mui/material";
import BaseDataGrid from "../../../../@core/MUI-Core/BaseDataGrid";
import { useState, useEffect } from "react";
import useInsertOnlineArticles from "./hooks/useInsertOnlineArticles";
import { Save } from "@mui/icons-material";
import BaseToolbar from "../../../../@core/MUI-Core/BaseToolBar";
import StatsTable from "./StatsTable";
import CheckIcon from "@mui/icons-material/Check";
import BaseChip from "../../../../@core/MUI-Core/BaseChip";
import { checkExistMultiple } from "../../../../api/adhocUploadDump/upload/online";
import CopyButton from "../../../../@core/CopyButton";

const ArticleGrid = ({ rows = [], setRows = () => {} }) => {
  const [gridRows, setGridRows] = useState(rows);
  const [selectedIds, setSelectedIds] = useState([]);
  const { loading, handleSubmit } = useInsertOnlineArticles();
  const [checkLoading, setCheckLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [statsData, setStatsData] = useState([]);

  // ✅ keep gridRows in sync if parent rows change
  useEffect(() => {
    setGridRows(rows);
  }, [rows]);

  const columns = [
    { field: "companyId", headerName: "Company", flex: 1 },
    { field: "headline", headerName: "Headline", flex: 2 },
    {
      field: "link",
      headerName: "Link",
      flex: 1,
      renderCell: (params) => (
        <Box>
          <CopyButton id={params.value} />
          <Link href={params.value} target="_blank" rel="noopener">
            {params.value ? "Link" : "N/A"}
          </Link>
        </Box>
      ),
    },
    { field: "languageCode", headerName: "Language", flex: 1 },
    {
      field: "date",
      headerName: "Date",
      flex: 1,
    },
    { field: "socialFeedId", headerName: "SocialFeedId", flex: 2 },
    {
      field: "status",
      headerName: "Status",
      flex: 2,
      renderCell: (params) => {
        let color = "default";

        if (params.value?.toLowerCase().includes("not uploaded")) {
          color = "error"; // 🔴 red
        } else if (
          params.value?.toLowerCase().includes("article already uploaded")
        ) {
          color = "success"; // ⚪ green
        } else if (params.value?.toLowerCase().includes("processing")) {
          color = "warning"; // 🟨 dark yellow
        }

        return (
          <BaseChip
            label={params.value || "Unknown"}
            color={color}
            variant="outlined"
          />
        );
      },
    },
    { field: "content", headerName: "Content", flex: 3 },
    { field: "summary", headerName: "Summary", flex: 2 },
  ];
  const checkSocialFeedExist = async () => {
    try {
      setCheckLoading(true);
      const filteredArticles = gridRows.filter((row) =>
        selectedIds.includes(row.id),
      );

      // send all links in a single POST request
      const links = filteredArticles.map((a) => a.link);
      const response = await checkExistMultiple(links);
      const payload = response?.data || {};
      const results = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];

      // build a map from link -> result item (server returns items with .result.link and .result.socialFeedId)
      const resultMap = new Map();
      results.forEach((res, i) => {
        const item = res ?? {};
        const link = item?.result?.link ?? filteredArticles[i]?.link;
        if (link) resultMap.set(link, item);
      });

      // update gridRows with status & socialFeedId
      const updatedRows = gridRows.map((row) => {
        if (!selectedIds.includes(row.id)) return row;

        const item = resultMap.get(row.link) || {};

        // prefer explicit message returned by API, fallback to known fields
        const statusMessage =
          item?.message || item?.apiStatus?.message || "Unknown";
        const socialFeedId = item?.result?.socialFeedId ?? null;

        return {
          ...row,
          status: statusMessage,
          socialFeedId,
        };
      });

      setGridRows(updatedRows);
      setSelectedIds([]);
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Error checking articles",
        severity: "error",
      });
    } finally {
      setCheckLoading(false);
    }
  };

  const extraActions = [
    {
      label: "check",
      tooltip: "Check Article is exist or not",
      icon: <CheckIcon />,
      onClick: checkSocialFeedExist,
      disabled: checkLoading,
    },
    {
      label: "Save",
      tooltip: "Save Selected Articles",
      icon: <Save />,
      onClick: () => {
        const filteredArticles = gridRows
          .filter(
            (row) =>
              selectedIds.includes(row.id) &&
              row?.status === "Article is not uploaded",
          )
          .map((article) => ({
            headline: article.headline,
            content: article.content,
            summary: article.summary,
            link: article.link,
            tags: article.tags,
            company: article.companyId,
            languageCode: article.languageCode,
            date: article.date,
          }));

        if (!filteredArticles.length)
          return setSnackbar({
            open: true,
            message: "No valid articles to save",
            severity: "error",
          });

        // save articles
        handleSubmit(filteredArticles, setStatsData, setSnackbar, () => {
          // after save, update grid rows
          setGridRows((prev) =>
            prev.map((row) =>
              selectedIds.includes(row.id) &&
              row?.status === "Article is not uploaded"
                ? { ...row, status: "Uploaded" }
                : row,
            ),
          );
        });

        setSelectedIds([]);
      },
      disabled: !selectedIds.length || loading,
    },
  ];

  return (
    <>
      <Box sx={{ height: "70vh" }}>
        <BaseDataGrid
          checkboxSelection
          rows={gridRows}
          columns={columns}
          slots={{ toolbar: BaseToolbar }}
          slotProps={{
            toolbar: { extraActions },
          }}
          rowSelectionModel={selectedIds}
          loading={loading}
          onRowSelectionModelChange={(ids) => setSelectedIds(ids)}
        />
      </Box>
      <StatsTable
        snackbar={snackbar}
        setSnackbar={setSnackbar}
        statsData={statsData}
      />
    </>
  );
};

ArticleGrid.propTypes = {
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      companyId: PropTypes.string,
      headline: PropTypes.string,
      link: PropTypes.string,
      date: PropTypes.string,
      content: PropTypes.string,
      summary: PropTypes.string,
      tags: PropTypes.string,
      publication: PropTypes.string,
      languageCode: PropTypes.string,
    }),
  ).isRequired,
  setRows: PropTypes.func.isRequired,
};

export default ArticleGrid;
