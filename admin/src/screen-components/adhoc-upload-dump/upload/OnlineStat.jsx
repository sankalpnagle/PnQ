import {
  Box,
  Typography,
  Stack,
  Avatar,
  Chip,
  Button,
  Link,
} from "@mui/material";
import DataGrid from "../DataGrid";
import { CalendarMonth, Language } from "@mui/icons-material";
import BaseDatePicker from "../../../@core/MUI-Core/BaseDatePicker";
import { useState } from "react";
import { getOnlineStats } from "../../../api/adhocUploadDump/upload/online";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import useDropdowns from "../../../hooks/useDropdowns";
import { formattedDate, formattedNextDay } from "../../../constants/dates";
import toast from "react-hot-toast";

const columns = [
  {
    field: "articleDate",
    headerName: "Article Date",
    flex: 1,
    renderCell: (params) => (
      <Stack direction="row" spacing={1} alignItems="center">
        <CalendarMonth fontSize="small" color="primary" />
        <Typography variant="body2">{params.value}</Typography>
      </Stack>
    ),
  },
  {
    field: "publication",
    headerName: "Publication",
    flex: 1.5,
    renderCell: (params) => (
      <Stack direction="row" spacing={1} alignItems="center">
        <Avatar
          sx={{ width: 28, height: 28 }}
          alt={params.value}
          src={`https://api.dicebear.com/7.x/initials/svg?seed=${params.value}`}
        />
        <Typography variant="body2" fontWeight={500}>
          {params.value}
        </Typography>
      </Stack>
    ),
  },
  {
    field: "headline",
    headerName: "Headline",
    flex: 2,
    renderCell: (params) => (
      <Typography variant="body2" fontWeight={500}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: "defaultCompanyId",
    headerName: "Company ID",
    flex: 1,
    renderCell: (params) => (
      <Typography variant="body2">{params.value || "N/A"}</Typography>
    ),
  },
  {
    field: "summary",
    headerName: "Summary",
    flex: 2,
    renderCell: (params) => (
      <Typography variant="body2">
        {params.value ? params.value : "No Summary"}
      </Typography>
    ),
  },

  {
    field: "language",
    headerName: "Language",
    flex: 1,
    renderCell: (params) => (
      <Chip
        label={params.value}
        icon={<Language />}
        size="small"
        color="info"
      />
    ),
  },

  {
    field: "link",
    headerName: "Link",
    flex: 1,
    renderCell: (params) => (
      <Link href={params.value} target="_blank">
        <Typography variant="body2">{params.value}</Typography>
      </Link>
    ),
  },
  {
    field: "uploadedBy",
    headerName: "Uploaded By",
    flex: 1.5,
    renderCell: (params) => (
      <Stack direction="row" spacing={1} alignItems="center">
        <Avatar
          sx={{ width: 28, height: 28 }}
          alt={params.value}
          src={`https://api.dicebear.com/7.x/initials/svg?seed=${params.value}`}
        />
        <Typography variant="body2">{params.value}</Typography>
      </Stack>
    ),
  },
];
const OnlineStat = () => {
  const [formDates, setFormDates] = useState({
    fromDate: formattedDate,
    toDate: formattedNextDay,
  });
  const [searchLoading, setSearchLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const { languageArray } = useDropdowns();

  function getLanguageName(id) {
    let allLangs = [...languageArray];
    return allLangs.find((l) => l.id === id)?.name;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSearchLoading(true);
      const params = {
        fromDate: formatMediaDate(formDates.fromDate, "print"),
        toDate: formatMediaDate(formDates.toDate, "print"),
      };
      const response = await getOnlineStats(params);
      if (response.length) {
        const formattedResponse = response.map((r, index) => ({
          id: index,
          ...r,
          language: getLanguageName(r.languageCode),
          articleDate: formatMediaDate(r.articleDate, "print"),
          uploadedBy: r?.auditInfo.created?.name || "N/A",
        }));
        setRows(formattedResponse);
      } else {
        toast("No data found");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <Box p={1}>
      <Box
        component={"form"}
        onSubmit={handleSubmit}
        sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}
      >
        <BaseDatePicker
          label={"Start Date"}
          showTime={false}
          value={formDates.fromDate}
          onChange={(fromDate) =>
            setFormDates((prev) => ({ ...prev, fromDate }))
          }
          required
        />
        <BaseDatePicker
          label={"End Date"}
          showTime={false}
          value={formDates.toDate}
          onChange={(toDate) => setFormDates((prev) => ({ ...prev, toDate }))}
          required
        />
        <Button
          //   size="small"
          variant="contained"
          type="submit"
          disabled={searchLoading}
        >
          Search
        </Button>
      </Box>
      <DataGrid columns={columns} rows={rows} loading={searchLoading} />
    </Box>
  );
};

export default OnlineStat;
