/* eslint-disable react-hooks/exhaustive-deps */
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { makeStyles } from "@mui/styles";

// hook
import useFetchMongoData from "../hooks/useFetchMongoData";

// * third party imports
import toast from "react-hot-toast";
// **constants
import { url, url_mongo } from "../constants/baseUrl";
import {
  dateTypes,
  qc1Array,
  qc2Array,
  qcPermissions,
} from "../constants/dataArray";
import { formattedDate, formattedNextDay } from "../constants/dates";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";

// ** component
import Datetype from "../components/research-dropdowns/Datetype";
import Qc1All from "../components/research-dropdowns/Qc1All";
import Qc2All from "../components/research-dropdowns/Qc2All";
import CustomMultiSelect from "../@core/CustomMultiSelect";
import BasicTabs from "../screen-components/dump-components/customTabPanel";
import Permissions from "../screen-components/dump-components/Permission";
import JobDetails from "../screen-components/dump-components/JobDetails";
import AlertDialogSlide from "../screen-components/dump-components/alertSlide";
import GlobalFilter from "../@core/global-filter/GlobalFilter";
import CustomSingleSelect from "../@core/CustomSingleSelect2";
import axiosInstance from "../../axiosConfig";
import useSettings from "../hooks/useSettings";
import useWebSocket from "../hooks/useWebSockets";
import useStore from "../store/store";
import CompanyCaution from "../@core/CompanyCaution";
import BaseDatePicker from "../@core/MUI-Core/BaseDatePicker";

const useStyle = makeStyles(() => ({
  dropDowns: {
    fontSize: "0.9em",
  },

  clientForm: {
    width: 300,
  },
  menuPaper: {
    maxHeight: 200,
    width: 200,
  },
}));
const Dump = () => {
  const { selectedClient: myClient, priorityClients, dates } = useSettings();

  // states
  const [tabValue, setTabValue] = useState(0);
  const [selectedClient, setSelectedClient] = useState(
    myClient?.clientId || ""
  );
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [dateType, setDateType] = useState("article");
  const [fromDate, setFromDate] = useState(dates?.startDate || formattedDate);
  const [toDate, setToDate] = useState(dates?.endDate || formattedNextDay);
  const [qc1Done, setQc1Done] = useState("2");
  const [qc2Done, setQc2Done] = useState("2");
  const [qc1By, setQc1By] = useState([]);
  const [qc2By, setQc2By] = useState([]);
  const [dumpLoading, setDumpLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedColumnsForDump, setSelectedColumnsForDump] = useState([]);
  const [qcPermission, setQcPermission] = useState(1);
  // job data
  const [jobData, setJobData] = useState([]);
  const [fetchDumpData, setFetchDumpData] = useState(false);
  const [loading, setLoading] = useState(false);
  const { fetchUsersData, usersData: usersArray } = useStore();

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  // * socket data
  const splittedUrl = url_mongo.split("//")[1];
  const jobUpdates = useWebSocket(`wss:${splittedUrl}/wss/jobs`);

  useEffect(() => {
    if (Array.isArray(jobUpdates) && jobUpdates.length > 0) {
      const updatedJobs = jobData.map((job) => {
        const matchingUpdate = jobUpdates.find(
          (update) => update.jobId === job.jobId
        );

        if (matchingUpdate) {
          return {
            ...job,
            jobStatus: matchingUpdate.jobStatus,
            jobFileLink: matchingUpdate.jobFileLink || job.jobFileLink,
          };
        }

        return job;
      });

      setJobData(updatedJobs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobUpdates]);


  // selectedDate must be less than 62 days
  useEffect(() => {
    const startDate = new Date(fromDate);
    const endDate = new Date(toDate);
    const timeDifference = Math.abs(endDate.getTime() - startDate.getTime());
    const dayDifference = Math.ceil(timeDifference / (1000 * 3600 * 24));

    if (dayDifference > 62) {
      toast("limit exceeding!");
    }
  }, [fromDate, toDate]);

  // company
  const { data: companyList } = useFetchMongoData(
    `/common/companyList?clientId=${selectedClient}`
  );
  const companies = companyList?.responseData?.data?.result || [];

  const handleDump = () => {
    if (!selectedClient) {
      return toast.error("Please select the fields.");
    }
    setDumpLoading((prev) => !prev);
    setOpenDialog(true);
    setDumpLoading((prev) => !prev);
  };
  // for the job details
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const screen_type = tabValue ? "print" : "online";
      const response = await axiosInstance.get(
        `/dumpLogs?screenType=${screen_type}`
      );
      if (response.data?.responseData?.statusCode === 1) {
        const result = response.data.responseData.data || [];
        const sortedResult = result.sort(
          (a, b) => new Date(b.jobDate) - new Date(a.jobDate)
        );
        setJobData(sortedResult);
      } else {
        toast(response.data.apiStatus.message);
      }
      setFetchDumpData(false);
    } catch (error) {
      toast.error("Error while fetching");
      setJobData([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabValue, fetchDumpData]);

  const handleReset = () => {
    setSelectedClient("");
    setSelectedCompanies([]);
    setDateType("");
    setFromDate(formattedDate);
    setToDate(formattedNextDay);
    setQc1Done("");
    setQc2Done("");
    setQc1By([]);
    setQc2By([]);
    setQcPermission(0);
  };

  const classes = useStyle();
  return (
    <Box sx={{ mx: 2, position: "relative" }}>
      <BasicTabs
        value={tabValue}
        setValue={setTabValue}
        setSelectedColumnsForDump={setSelectedColumnsForDump}
        setJobsData={setJobData}
      />

      <GlobalFilter>
        <CompanyCaution />
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Typography component={"div"}>
            <CustomSingleSelect
              dropdownWidth={300}
              dropdownToggleWidth={300}
              keyId="clientId"
              keyName="clientName"
              options={priorityClients}
              title="Client"
              selectedItem={selectedClient}
              setSelectedItem={setSelectedClient}
              height={35}
              isRequired
            />
          </Typography>
          <Typography component={"div"}>
            <CustomMultiSelect
              dropdownToggleWidth={250}
              dropdownWidth={250}
              keyId="companyId"
              keyName="companyName"
              options={companies || []}
              selectedItems={selectedCompanies}
              setSelectedItems={setSelectedCompanies}
              title="companies"
              height={35}
            />
          </Typography>
          <Typography component={"div"}>
            <Datetype
              dateType={dateType}
              setDateType={setDateType}
              dateTypes={dateTypes}
              classes={classes}
            />
          </Typography>

          {
            // only show when tab is print
            !!tabValue && (
              <div className="mb-[2px]">
                <Permissions
                  value={qcPermission}
                  setValue={setQcPermission}
                  classes={classes}
                  width={120}
                  mapValue={qcPermissions}
                  placeholder="Permission"
                />
              </div>
            )
          }
          <BaseDatePicker
            label="Start Date"
            showTime
            required
            value={fromDate}
            onChange={(value) => setFromDate(value)}
          />
          <BaseDatePicker
            label="End Date"
            showTime
            required
            value={toDate}
            onChange={(value) => setToDate(value)}
          />
          <Box>
            <Qc1All
              qc1done={qc1Done}
              setQc1done={setQc1Done}
              classes={classes}
              qc1Array={qc1Array}
            />
          </Box>
          <Box>
            <Qc2All
              qc2done={qc2Done}
              setQc2done={setQc2Done}
              classes={classes}
              qc2Array={qc2Array}
            />
          </Box>

          <Typography component={"div"} width={200}>
            <CustomMultiSelect
              dropdownToggleWidth={200}
              dropdownWidth={200}
              keyId="userName"
              keyName="userName"
              options={usersArray}
              setSelectedItems={setQc1By}
              selectedItems={qc1By}
              title="QC1 By"
              height={35}
            />
          </Typography>

          <Typography component={"div"} width={200}>
            <CustomMultiSelect
              dropdownToggleWidth={200}
              dropdownWidth={200}
              keyId="userName"
              keyName="userName"
              options={usersArray}
              setSelectedItems={setQc2By}
              selectedItems={qc2By}
              title="QC2 By"
              height={35}
            />
          </Typography>
          <Button
            size="small"
            variant={dumpLoading ? "outlined" : "contained"}
            onClick={handleDump}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            disabled={dumpLoading}
            startIcon={
              dumpLoading ? <CircularProgress size={"1em"} /> : <SearchIcon />
            }
          >
            Dump
          </Button>
          <Button size="small" variant="outlined" onClick={handleReset}>
            <ClearIcon />
          </Button>
        </Box>
      </GlobalFilter>

      <JobDetails rows={jobData} URI={url} loading={loading} />
      <AlertDialogSlide
        open={openDialog}
        setOpen={setOpenDialog}
        selectedColumnForDump={selectedColumnsForDump}
        setSelectedColumnsForDump={setSelectedColumnsForDump}
        tabValue={tabValue}
        clientId={selectedClient}
        companyId={selectedCompanies}
        dateType={dateType}
        fromDate={fromDate}
        toDate={toDate}
        qc1By={qc1By}
        qc2By={qc2By}
        isQc1={qc1Done}
        isQc2={qc2Done}
        qcPermission={qcPermission}
        setFetchDumpData={setFetchDumpData}
      />
    </Box>
  );
};

export default Dump;
