import { useState, useMemo, Fragment, useEffect } from "react";
import { Box, Divider, Card, Button } from "@mui/material";
import { AiOutlineDownload } from "react-icons/ai";

// * third party imports
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

//* components
import { formattedDate, formattedNextDay } from "../constants/dates";
import NavigateTabs from "../screen-components/analytics-components/NavigateTabs";
import SearchFilters from "../screen-components/analytics-components/SearchFilters";
import axiosInstance from "../../axiosConfig";
import QcActivityTable from "../screen-components/analytics-components/QcActivityTable";
import LogsTable from "../screen-components/analytics-components/LogsTable";
import { getEndpoint } from "../screen-components/analytics-components/helpers/getEndpoints";
import { getParams } from "../screen-components/analytics-components/helpers/getParams";
import { getRowClassName } from "../screen-components/analytics-components/helpers/getRowClassName";
import TotalEfforts from "../screen-components/analytics-components/TotalEfforts";
import UserEffortsTable from "../screen-components/analytics-components/UserEffortsTable";
import useStore from "../store/store";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

const Analytics = () => {
  // * table data variables
  const [gridData, setGridData] = useState([]);
  const [articleData, setArticleData] = useState([]);
  const [competitionData, setCompetitionData] = useState([]);

  // * retrieve
  const [gridDataLoading, setGridDataLoading] = useState(false);
  const [selectedClients, setSelectedClients] = useState([]);
  const [selectedPrintAndOnline, setSelectedPrintAndOnline] = useState([]);
  const [selectedHeaders, setSelectedHeaders] = useState([]);
  const [withCompetition, setWithCompetition] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [fromDate, setFromDate] = useState(formattedDate);
  const [toDate, setToDate] = useState(formattedNextDay);
  const [threshHold, setThreshHold] = useState();
  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
    // * clear the dropdown values after tab change
    setGridData([]);
    setArticleData([]);
    setCompetitionData([]);
    setSelectedClients([]);
    setSelectedPrintAndOnline([]);
    setSelectedHeaders([]);
    setSelectedUsers([]);

    setThreshHold();
  };

  // * data hooks
  const { fetchUsersData, usersData } = useStore();

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  const articleDataColumn = useMemo(
    () => [
      { field: "username", headerName: "Username", width: 150 },
      { field: "media", headerName: "Media", width: 150 },
      { field: "date", headerName: "QC Date", width: 150 },
      { field: "qc1Count", headerName: "QC1", width: 150 },
      { field: "qc2Count", headerName: "QC2", width: 150 },
    ],
    []
  );
  const competitionYes = useMemo(
    () => [
      { field: "username", headerName: "Username", width: 150 },
      { field: "media", headerName: "Media", width: 150 },
      { field: "clientName", headerName: "Client Name", width: 200 },
      { field: "companyName", headerName: "Company Name", width: 200 },
      { field: "date", headerName: "QC Date", width: 150 },
      { field: "qc1Count", headerName: "QC1", width: 150 },
      { field: "qc2Count", headerName: "QC2", width: 150 },
    ],
    []
  );

  const competitionNo = useMemo(
    () => [
      { field: "username", headerName: "Username", width: 150 },
      { field: "media", headerName: "Media", width: 150 },
      { field: "clientName", headerName: "Client Name", width: 200 },
      { field: "date", headerName: "QC Date", width: 150 },
      { field: "qc1Count", headerName: "QC1", width: 150 },
      { field: "qc2Count", headerName: "QC2", width: 150 },
    ],
    []
  );

  const competitionDataColumn = withCompetition
    ? competitionYes
    : competitionNo;

  const handleFetchRecords = async () => {
    if (!value && !selectedPrintAndOnline.length) {
      toast.error("Please select Media.");
      return;
    }
    const data = usersData || [];
    const usernames = selectedUsers.map((id) => {
      const user = data.find((entry) => entry._id === id);
      return user ? user.userName : null;
    });
    try {
      setGridDataLoading(true);

      const endpoint = getEndpoint(value);
      const params = getParams(
        value,
        fromDate,
        toDate,
        selectedPrintAndOnline,
        selectedClients,
        usernames,
        selectedHeaders,
        withCompetition,
        threshHold
      );
      const response = await axiosInstance.get(endpoint, {
        params,
      });

      if (response.data.responseData.statusCode === 1) {
        const data = response.data.responseData.data;
        if (value) {
          setGridData(data || []);
        }
        if (!value) {
          const data = response.data.responseData.data;
          const article = data.articles;
          const competition = data.competition;
          setArticleData(article || []);
          setCompetitionData(competition || []);
        }
      }
    } catch (error) {
      toast.error("Error while fetching records.");
    } finally {
      setGridDataLoading(false);
    }
  };

  // * grid rows
  const rows = gridData.map((item, index) => ({ id: index + 1, ...item }));
  const articleRows = articleData.map((item, index) => ({
    id: index + 1,
    ...item,
  }));
  const competitionRows = competitionData.map((item, index) => ({
    id: index + 1,
    ...item,
  }));
  const valueTwoRows = gridData.map((item, index) => ({
    id: index + 1,
    ...item,
    TOTAL_HOURS:
      typeof item.TOTAL_HOURS === "number"
        ? parseFloat(item.TOTAL_HOURS.toFixed(2))
        : item.TOTAL_HOURS,
  }));

  // Function to handle Excel export
  const handleExportToExcel = () => {
    const wb = XLSX.utils.book_new();

    if (value === 2) {
      const dateRangeData = [
        { fromDate: fromDate.split(" ")[0], toDate: toDate.split(" ")[0] },
      ];
      const dateRangeSheet = XLSX.utils.json_to_sheet(dateRangeData, {
        skipHeader: true,
      });
      XLSX.utils.book_append_sheet(wb, dateRangeSheet, "Date Range");

      const dataWithDateRange = [
        { date: `From: ${fromDate.split(" ")[0]} To: ${toDate.split(" ")[0]}` },
        ...valueTwoRows,
      ];

      const dataSheet = XLSX.utils.json_to_sheet(dataWithDateRange);
      XLSX.utils.book_append_sheet(wb, dataSheet, "Data");
    } else {
      const articleSheet = XLSX.utils.json_to_sheet(articleRows);
      const competitionSheet = XLSX.utils.json_to_sheet(competitionRows);
      XLSX.utils.book_append_sheet(wb, articleSheet, "Article Data");
      XLSX.utils.book_append_sheet(wb, competitionSheet, "Competition Data");
    }

    const excelFileName = "analytics_data.xlsx";
    XLSX.writeFile(wb, excelFileName);
  };

  return (
    <Box sx={{ px: 2 }}>
      <Box sx={{ width: "100%" }}>
        <NavigateTabs value={value} handleChange={handleChange} />
      </Box>
      <SearchFilters
        value={value}
        selectedClients={selectedClients}
        setSelectedClients={setSelectedClients}
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        selectedHeaders={selectedHeaders}
        setSelectedHeaders={setSelectedHeaders}
        selectedPrintAndOnline={selectedPrintAndOnline}
        setSelectedPrintAndOnline={setSelectedPrintAndOnline}
        withCompetition={withCompetition}
        setWithCompetition={setWithCompetition}
        fromDate={fromDate}
        setFromDate={setFromDate}
        toDate={toDate}
        setToDate={setToDate}
        gridDataLoading={gridDataLoading}
        handleFetchRecords={handleFetchRecords}
        threshHold={threshHold}
        setThreshHold={setThreshHold}
      />
      <Divider sx={{ my: 1 }} />
      <Card sx={{ width: "100%" }}>
        {value === 0 && (
          <QcActivityTable
            articleDataColumn={articleDataColumn}
            articleRows={articleRows}
            competitionDataColumn={competitionDataColumn}
            competitionRows={competitionRows}
            gridDataLoading={gridDataLoading}
            handleExportToExcel={handleExportToExcel}
            articleData={articleData}
            competitionData={competitionData}
          />
        )}
        {value === 1 && (
          <LogsTable rows={rows} gridDataLoading={gridDataLoading} />
        )}
        {value === 2 && (
          <Fragment>
            <Box sx={{ pl: 2.5 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={handleExportToExcel}
                startIcon={<AiOutlineDownload />}
              >
                EXPORT
              </Button>
            </Box>

            <UserEffortsTable
              gridDataLoading={gridDataLoading}
              valueTwoRows={valueTwoRows}
              selectedHeaders={selectedHeaders}
            />
          </Fragment>
        )}
        {value === 3 && (
          <TotalEfforts
            getRowClassName={getRowClassName}
            gridDataLoading={gridDataLoading}
            gridData={gridData}
          />
        )}
      </Card>
    </Box>
  );
};

export default Analytics;
