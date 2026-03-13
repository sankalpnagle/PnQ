import {
  Avatar,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import useDropdowns from "../../../hooks/useDropdowns";
// * icons
import SearchIcon from "@mui/icons-material/Search";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import AddNewPrintArticle from "./AddNewPrintArticle";
import useFetchMongoData from "../../../hooks/useFetchMongoData";
import BaseDatePicker from "../../../@core/MUI-Core/BaseDatePicker";
import { formattedDate, formattedNextDay } from "../../../constants/dates";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import {
  getPrintStats,
  resetPrintOcrStatus,
} from "../../../api/adhocUploadDump/upload/print";
import toast from "react-hot-toast";
import DataGrid from "../DataGrid";
import {
  CalendarMonth,
  Description,
  Language,
  LocationOn,
  CheckCircle,
  Pending,
  Error as ErrorIcon,
  RestartAlt,
} from "@mui/icons-material";
import ImageIds from "./print/ImageIds";

const columns = [
  {
    field: "imageIds",
    headerName: "Image IDs",
    flex: 1,
    renderCell: (params) => <ImageIds imageIds={params.value} />,
  },
  {
    field: "ocrStatus",
    headerName: "Status",
    flex: 0.8,
    renderCell: (params) => {
      const status = params.value?.toLowerCase();
      let icon, color;

      if (status === "completed" || status === "success") {
        icon = <CheckCircle fontSize="small" />;
        color = "success";
      } else if (status === "pending" || status === "processing") {
        icon = <Pending fontSize="small" />;
        color = "warning";
      } else if (status === "failed" || status === "error") {
        icon = <ErrorIcon fontSize="small" />;
        color = "error";
      } else {
        icon = <Pending fontSize="small" />;
        color = "default";
      }

      return (
        <Chip
          label={params.value || "N/A"}
          icon={icon}
          size="small"
          color={color}
          variant="outlined"
        />
      );
    },
  },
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
    field: "publicationName",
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
    field: "city",
    headerName: "City",
    flex: 1,
    renderCell: (params) => (
      <Chip
        label={params.value}
        icon={<LocationOn />}
        size="small"
        //   color="secondary"
        variant="outlined"
      />
    ),
  },
  {
    field: "defaultCompanyName",
    headerName: "Company Name",
    flex: 1,
    renderCell: (params) => (
      <Chip
        label={params.value}
        icon={<LocationOn />}
        size="small"
        //   color="secondary"
        variant="outlined"
      />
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
    field: "pageNumber",
    headerName: "Page No.",
    flex: 0.7,
    renderCell: (params) => (
      <Stack direction="row" spacing={1} alignItems="center">
        <Description fontSize="small" color="primary" />
        <Typography variant="body2" fontWeight={600}>
          {params.value}
        </Typography>
      </Stack>
    ),
  },

  {
    field: "scanBy",
    headerName: "Scanned By",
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

const PrintControl = () => {
  const [formFields, setFormFields] = useState({
    fromDate: formattedDate,
    toDate: formattedNextDay,
    city: "",
    publication: "",
    page: "",
  });
  const [open, setOpen] = useState(false);
  // data hook
  const { cityArray, languageArray } = useDropdowns();

  const { data } = useFetchMongoData(
    `/cityWisePrintPubs?cityId=${formFields.city}`,
    !!formFields.city
  );
  const publications = useMemo(
    () => data?.responseData?.data?.result || [],
    [data]
  );

  function getLanguageName(id) {
    let allLangs = [...languageArray];
    return allLangs.find((l) => l.id === id)?.name;
  }

  const [searchLoading, setSearchLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    if (e?.preventDefault) {
      e.preventDefault();
    }
    try {
      setSearchLoading(true);
      const params = {
        fromDate: formatMediaDate(formFields.fromDate, "print"),
        toDate: formatMediaDate(formFields.toDate, "print"),
      };
      const response = await getPrintStats(params);
      if (response.length) {
        const formattedResponse = response.map((r, index) => ({
          id: index,
          ...r,
          pageNumber: r.pageNumber,
          city: r.cityName,
          language: getLanguageName(r.languageCode),
          articleDate: formatMediaDate(r.articleDate, "print"),
          scanBy: r?.auditInfo?.created?.name || "N/A",
          imageIds: r?.imageIds || [],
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

  const extractRecordId = (record) =>
    record?.ocrJobId || record?.articleId || record?._id || record?.id || null;

  const failedRecordIds = useMemo(
    () =>
      rows
        .filter(
          (row) =>
            typeof row?.ocrStatus === "string" &&
            row.ocrStatus.toLowerCase().includes("fail")
        )
        .map(extractRecordId)
        .filter(Boolean),
    [rows]
  );

  const handleResetFailedOcr = async () => {
    if (!failedRecordIds.length) {
      toast("No failed OCR records to reset.");
      return;
    }
    try {
      setResetLoading(true);
      await resetPrintOcrStatus(failedRecordIds);
      toast.success("Reset triggered for failed OCR records.");
      await handleSubmit();
    } catch (error) {
      console.error(error);
      toast.error("Failed to reset OCR status.");
    } finally {
      setResetLoading(false);
    }
  };

  const extraActions = [
    {
      label: resetLoading ? "Resetting..." : "Reset Failed OCR",
      tooltip: "Reset OCR status for failed rows",
      icon: <RestartAlt fontSize="small" />,
      onClick: handleResetFailedOcr,
      disabled: resetLoading || !failedRecordIds.length,
    },
  ];

  return (
    <Paper variant="outlined" sx={{ p: 1 }}>
      <Box
        component={"form"}
        className="flex-box"
        gap={1}
        pb={1}
        onSubmit={handleSubmit}
      >
        <BaseDatePicker
          label={"Start Date"}
          showTime={false}
          value={formFields.fromDate}
          onChange={(fromDate) =>
            setFormFields((prev) => ({ ...prev, fromDate }))
          }
          required
        />
        <BaseDatePicker
          label={"End Date"}
          showTime={false}
          value={formFields.toDate}
          onChange={(toDate) => setFormFields((prev) => ({ ...prev, toDate }))}
          required
        />
        {/* <Typography component={"div"}>
          <CustomSingleSelect
            keyId="cityId"
            keyName="cityName"
            options={cityArray}
            title="City"
            isRequired
            dropdownToggleWidth={250}
            dropdownWidth={250}
            selectedItem={formFields.city}
            setSelectedItem={(value) =>
              setFormFields((prev) => ({ ...prev, city: value }))
            }
            height={35}
          />
        </Typography> */}
        {/* <Typography component={"div"}>
          <CustomSingleSelect
            keyId="id"
            keyName="name"
            options={publications}
            title="Publication"
            isRequired
            dropdownToggleWidth={250}
            dropdownWidth={250}
            selectedItem={formFields.language}
            setSelectedItem={(value) =>
              setFormFields((prev) => ({ ...prev, publication: value }))
            }
            height={35}
          />
        </Typography>
        <CustomTextField
          isMediumSize
          placeholder={"Page"}
          type={"number"}
          width={100}
          value={formFields.page}
          setValue={(value) =>
            setFormFields((prev) => ({ ...prev, page: value }))
          }
        /> */}
        <Button
          startIcon={<SearchIcon />}
          variant="contained"
          type="submit"
          disabled={searchLoading}
        >
          Search
        </Button>
        <Button
          startIcon={<AddCircleOutlineIcon />}
          variant="outlined"
          onClick={() => setOpen(true)}
        >
          Add
        </Button>
        <AddNewPrintArticle
          open={open}
          onClose={() => setOpen(false)}
          cityArray={cityArray}
          publicationArray={publications}
        />
      </Box>
      <DataGrid
        loading={searchLoading}
        columns={columns}
        rows={rows}
        extraActions={extraActions}
      />
    </Paper>
  );
};

export default PrintControl;
