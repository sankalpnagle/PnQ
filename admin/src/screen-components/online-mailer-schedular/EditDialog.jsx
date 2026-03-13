/* eslint-disable react-hooks/exhaustive-deps */
import {
  Button,
  Box,
  Typography,
  Switch,
  FormControl,
  FormControlLabel,
  Checkbox,
  Divider,
  CircularProgress,
  Select,
  MenuItem,
  Tabs,
  Tab,
  InputLabel,
} from "@mui/material";
import {
  PrintRounded,
  LanguageRounded,
  AllInclusiveRounded,
  MenuBookRounded,
} from "@mui/icons-material";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import PropTypes from "prop-types";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import YesOrNo from "../../@core/YesOrNo";
import { makeStyles } from "@mui/styles";
import toast from "react-hot-toast";
import axiosInstance from "../../../axiosConfig";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import { weeklyDays } from "../../constants/dataArray";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import useStore from "../../store/store";
import useDropdowns from "../../hooks/useDropdowns";
import { useApiQuery } from "../../hooks/useApiQuery";
import { getClientSettings } from "../../api/clientmaster/clientDetails";
import MailerInfoDisplay from "./MailerInfoDisplay";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

// removed styled components; using Box/Switch with sx inline styles instead

const timeStampData = [
  { id: "00:00", timestamp: "00:00" },
  { id: "00:30", timestamp: "00:30" },
  { id: "01:00", timestamp: "01:00" },
  { id: "01:30", timestamp: "01:30" },
  { id: "02:00", timestamp: "02:00" },
  { id: "02:30", timestamp: "02:30" },
  { id: "03:00", timestamp: "03:00" },
  { id: "03:30", timestamp: "03:30" },
  { id: "04:00", timestamp: "04:00" },
  { id: "04:30", timestamp: "04:30" },
  { id: "05:00", timestamp: "05:00" },
  { id: "05:30", timestamp: "05:30" },
  { id: "06:00", timestamp: "06:00" },
  { id: "06:30", timestamp: "06:30" },
  { id: "07:00", timestamp: "07:00" },
  { id: "07:30", timestamp: "07:30" },
  { id: "08:00", timestamp: "08:00" },
  { id: "08:30", timestamp: "08:30" },
  { id: "08:45", timestamp: "08:45" },
  { id: "09:00", timestamp: "09:00" },
  { id: "09:30", timestamp: "09:30" },
  { id: "10:00", timestamp: "10:00" },
  { id: "10:15", timestamp: "10:15" },
  { id: "10:30", timestamp: "10:30" },
  { id: "10:45", timestamp: "10:45" },
  { id: "11:00", timestamp: "11:00" },
  { id: "11:30", timestamp: "11:30" },
  { id: "12:00", timestamp: "12:00" },
  { id: "12:30", timestamp: "12:30" },
  { id: "13:00", timestamp: "13:00" },
  { id: "13:30", timestamp: "13:30" },
  { id: "14:00", timestamp: "14:00" },
  { id: "14:30", timestamp: "14:30" },
  { id: "15:00", timestamp: "15:00" },
  { id: "15:30", timestamp: "15:30" },
  { id: "16:00", timestamp: "16:00" },
  { id: "16:30", timestamp: "16:30" },
  { id: "17:00", timestamp: "17:00" },
  { id: "17:30", timestamp: "17:30" },
  { id: "18:00", timestamp: "18:00" },
  { id: "18:30", timestamp: "18:30" },
  { id: "19:00", timestamp: "19:00" },
  { id: "19:30", timestamp: "19:30" },
  { id: "20:00", timestamp: "20:00" },
  { id: "20:30", timestamp: "20:30" },
  { id: "21:00", timestamp: "21:00" },
  { id: "21:30", timestamp: "21:30" },
  { id: "22:00", timestamp: "22:00" },
  { id: "22:30", timestamp: "22:30" },
  { id: "23:00", timestamp: "23:00" },
  { id: "23:30", timestamp: "23:30" },
];

const EditDialog = ({
  open,
  handleClose,
  row,
  openedFromWhere,
  handleFetch,
  clientIds,
}) => {
  const classes = useStyle();

  const [screenTypeDD, setScreenTypeDD] = useState("print");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedCompany, setSelectedCompany] = useState([]);
  const [weekly, setWeekly] = useState([]);
  const [every, setEvery] = useState("Daily");
  const [timeStamps, setTimeStamps] = useState([]);
  const [report, setReport] = useState({
    sendReport: "",
    lastReport: "",
  });

  const [active, setActive] = useState("");
  const [initialState, setInitialState] = useState(null);
  const [login, setLogin] = useState("");
  const [loginNames, setLoginNames] = useState([]);
  const [modifiedData, setModifiedData] = useState([]);
  const [insertStatus, setInsertStatus] = useState([
    {
      entityType: "print",
      // companyIds: [],
      // isSendReport: false,
      // isIncludeReport: false,
      slots: [],
      loginName: "",
      frequency: "Daily",
      updateType: "I",
    },
    {
      entityType: "online",
      // companyIds: [],
      // isSendReport: false,
      // isIncludeReport: false,
      slots: [],
      loginName: "",
      frequency: "Daily",
      updateType: "I",
    },
    {
      entityType: "both",
      // companyIds: [],
      // isSendReport: false,
      // isIncludeReport: false,
      slots: [],
      loginName: "",
      frequency: "Daily",
      updateType: "I",
    },
    {
      entityType: "magazine",
      // companyIds: [],
      // isSendReport: false,
      // isIncludeReport: false,
      slots: [],
      loginName: "",
      frequency: "Daily",
      updateType: "I",
    },
  ]);
  const [insertStatus2, setInsertStatus2] = useState([
    {
      entityType: "print",
      login: "",
      weekly: "",
    },
    {
      entityType: "online",
      login: "",
      weekly: "",
    },
    {
      entityType: "both",
      login: "",
      weekly: "",
    },
    {
      entityType: "magazine",
      login: "",
      weekly: "",
    },
  ]);

  useLayoutEffect(() => {
    const fetchLoginDetail = async () => {
      try {
        const response = await axiosInstance.get(
          `/getUserForClient?clientId=${row?.id || selectedClient}`,
        );
        if (response.data.responseData.statusCode === 1) {
          const loginNames = response.data.responseData.data || [];
          setLoginNames(Array.isArray(loginNames) ? loginNames : []);
        }
      } catch (error) {
        console.log(error.message);
      }
    };
    if (open) {
      fetchLoginDetail();
    }
  }, [open, row?.id, selectedClient]);

  // * fetch client wise data
  const [fetchedRow, setFetchedRow] = useState(null);
  const fetchScheduleData = async () => {
    try {
      const response = await axiosInstance.get(
        `/scheduleForClient?clientId=${row?.id}`,
      );
      if (response.data.responseData.statusCode === 1) {
        setFetchedRow(response.data.responseData.data);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    if (open && openedFromWhere === "edit") {
      fetchScheduleData();
    }
  }, [open, openedFromWhere, row]);

  useEffect(() => {
    if (open && openedFromWhere === "edit") {
      const modifiedScreenData = modifiedData?.[screenTypeDD];

      const filteredCompanies =
        fetchedRow?.scheduledCompanies
          ?.filter((company) => company.isActive)
          .map((company) => company.companyId) || [];

      const timeStamps = modifiedScreenData?.slotUpdates?.length
        ? modifiedScreenData.slotUpdates
            .filter((slot) => slot.isActive)
            .map((slot) => slot.time)
        : fetchedRow?.schedule
            ?.filter(
              (scheduleItem) =>
                scheduleItem.isActive &&
                scheduleItem.entityType === screenTypeDD &&
                scheduleItem.loginName === login,
            )
            .map((scheduleItem) => scheduleItem.time) || [];

      const filteredWeekly =
        fetchedRow?.excludeDays
          ?.filter(
            (weekly) =>
              weekly.loginName === login && weekly.screenType === screenTypeDD,
          )
          .flatMap((weekly) => weekly.excludeDays) || [];

      const newInitialData = {
        selectedClient: fetchedRow?.clientId,
        selectedCompany: modifiedScreenData?.companyUpdates?.length
          ? modifiedScreenData.companyUpdates.map(
              (company) => company.companyId,
            )
          : filteredCompanies,
        active: fetchedRow?.active,
        every: fetchedRow?.schedule[0]?.isDayOrMonth || "Daily",
        loginName: login || fetchedRow?.schedule[0]?.loginName,
        timeStamps: timeStamps,
        report: {
          sendReport: report.sendReport ? "Yes" : fetchedRow?.sendReport,
          lastReport: report.lastReport ? "Yes" : fetchedRow?.lastReport,
        },
        weekly: filteredWeekly || [],
      };

      setInitialState(newInitialData);

      const hasChanges =
        JSON.stringify(newInitialData) !== JSON.stringify(initialState);

      if (hasChanges) {
        setSelectedClient(newInitialData.selectedClient);
        setSelectedCompany(newInitialData.selectedCompany);
        setActive(newInitialData.active);
        setEvery(newInitialData.every);
        setTimeStamps(newInitialData.timeStamps);
        setReport(newInitialData.report);
        setLogin(newInitialData.loginName);
        setWeekly(newInitialData.weekly);
      } else {
        if (initialState) {
          setSelectedClient(initialState.selectedClient || fetchedRow?.id);
          setSelectedCompany(initialState.selectedCompany || filteredCompanies);
          setActive(initialState.active || fetchedRow?.active);
          setEvery(
            initialState.every ||
              fetchedRow.schedule[0]?.isDayOrMonth ||
              "Daily",
          );
          setTimeStamps(initialState.timeStamps || timeStamps);
          setReport(
            initialState.report || {
              sendReport: fetchedRow?.sendReport || !!report.sendReport,
              lastReport: fetchedRow?.lastReport || !!report.lastReport,
            },
          );
          setWeekly(initialState?.weekly);
        }
      }
    }
  }, [open, openedFromWhere, fetchedRow, screenTypeDD, login]);

  // * save the changes in state
  useEffect(() => {
    const detectChanges = () => {
      if (!initialState) return;

      // Filter removed and added companies
      const removedCompanies = initialState.selectedCompany.filter(
        (companyId) => !selectedCompany.includes(companyId),
      );
      const addedCompanies = selectedCompany.filter(
        (companyId) => !initialState.selectedCompany.includes(companyId),
      );

      // Filter removed and added time slots
      const removedSlots = initialState.timeStamps?.filter(
        (stamp) => !timeStamps.includes(stamp),
      );
      const addedSlots = timeStamps.filter(
        (stamp) => !initialState.timeStamps.includes(stamp),
      );

      // Filter removed and added time slots

      // Prepare company updates
      const companyUpdates = [
        ...removedCompanies.map((companyId) => ({
          companyId,
          isActive: false,
        })),
        ...addedCompanies.map((companyId) => ({
          companyId,
          isActive: true,
        })),
      ];

      // Prepare slot updates
      const slotUpdates = [
        ...removedSlots.map((time) => ({
          time,
          isActive: false,
        })),
        ...addedSlots.map((time) => ({
          time,
          isActive: true,
        })),
      ];

      const hasCompanyChanges = companyUpdates.length > 0;
      const hasSlotChanges = slotUpdates.length > 0;

      // Update only if there are actual changes
      if (hasCompanyChanges || hasSlotChanges) {
        setModifiedData((prevData) => ({
          ...prevData,
          [screenTypeDD]: {
            ...prevData[screenTypeDD],
            companyUpdates: hasCompanyChanges
              ? companyUpdates
              : prevData[screenTypeDD]?.companyUpdates || [],
            slotUpdates: hasSlotChanges
              ? slotUpdates
              : prevData[screenTypeDD]?.slotUpdates || [],
          },
        }));
      }
    };
    detectChanges();
  }, [selectedCompany, timeStamps, screenTypeDD, initialState, report]);

  // * insert status
  useEffect(() => {
    if (open && openedFromWhere === "add") {
      setInsertStatus((prevInsertStatus) => {
        let updatedInsertStatus = [...prevInsertStatus];

        const createEntityStatus = (entityType) => ({
          entityType,
          companyIds: selectedCompany,
          isSendReport: report.sendReport,
          isIncludeReport: report.lastReport,
          slots: timeStamps,
          loginName: login,
          frequency: every || "Daily",
          updateType: "I",
        });

        const updateEntityStatus = (entityType) => {
          const existingIndex = updatedInsertStatus.findIndex(
            (status) => status.entityType === entityType,
          );
          if (existingIndex !== -1) {
            updatedInsertStatus[existingIndex] = createEntityStatus(entityType);
          } else {
            updatedInsertStatus.push(createEntityStatus(entityType));
          }
        };

        // Handle "print"
        if (screenTypeDD === "print") {
          updateEntityStatus("print");
        }

        // Handle "online"
        if (screenTypeDD === "online") {
          updateEntityStatus("online");
        }

        // Handle "both"
        if (screenTypeDD === "both") {
          updateEntityStatus("both");
        }

        // Handle "Magazine"
        if (screenTypeDD === "magazine") {
          updateEntityStatus("magazine");
        }

        return updatedInsertStatus;
      });
    }
  }, [
    open,
    openedFromWhere,
    screenTypeDD,
    selectedCompany,
    report,
    timeStamps,
    every,
  ]);

  useEffect(() => {
    if (insertStatus.length > 0 && openedFromWhere === "add") {
      const currentEntity = insertStatus.find(
        (status) => status.entityType === screenTypeDD,
      );

      if (currentEntity) {
        if (
          timeStamps.length !== currentEntity.slots.length ||
          !timeStamps.every(
            (time, index) => time === currentEntity.slots[index],
          )
        ) {
          setTimeStamps(currentEntity.slots || []);
        }

        if (every !== currentEntity.frequency) {
          setEvery(currentEntity.frequency || "Daily");
        }

        if (login !== currentEntity.loginName) {
          setLogin(currentEntity.loginName || "");
        }
      }
    }
  }, [screenTypeDD]);

  useEffect(() => {
    if (openedFromWhere === "add") {
      setInsertStatus2((prev) =>
        prev.map((item) =>
          item.entityType === screenTypeDD
            ? {
                ...item,
                entityType: screenTypeDD,
                login: login,
                weekly: weekly,
              }
            : item,
        ),
      );
    }
  }, [screenTypeDD, login, weekly, openedFromWhere]);

  // * get the mailerFormats
  const { data: mailerFormats } = useApiQuery({
    key: ["mailerFormats", row?.id],
    apiFn: getClientSettings,
    params: row?.id,
    enabled: !!row?.id,
  });

  const mailerInfo = useMemo(() => {
    const info = mailerFormats?.mailerInfo;
    if (!info) return {};

    const base = {
      mailerFormat: info.mailerFormat,
      mailerLogic: info.mailerLogic,
    };

    if (info.showFormatForAllEntities !== "Y") return base;

    const screen = info.screenMailerFormat?.[screenTypeDD];

    return {
      mailerFormat: screen?.mailerFormat ?? base.mailerFormat,
      mailerLogic: screen?.mailerLogic ?? base.mailerLogic,
    };
  }, [mailerFormats?.mailerInfo, screenTypeDD]);

  const { mailerLogicArray: mailerLogicOptions } = useDropdowns();
  const { mailerFormatData: mailerFormatOptions, fetchMailerFormatData } =
    useStore();

  useEffect(() => {
    if (open && mailerInfo?.mailerLogic) {
      fetchMailerFormatData(mailerInfo.mailerLogic);
    }
  }, [open, mailerInfo?.mailerLogic, fetchMailerFormatData]);

  const handleCheckboxChange = (event) => {
    setActive(event.target.checked ? "Yes" : "No");
  };

  const handleChange = (event, newValue) => {
    if (modifiedData?.length || Object.keys(modifiedData)?.length) {
      toast.warn("Please save the changes first.");
      return;
    }
    setScreenTypeDD(newValue);
  };

  // Fetching data
  const { clientData: clientsArray, fetchClientData } = useStore();
  const { data: companyData } = useFetchMongoData(
    `/schedulerCompanies?clientId=${selectedClient}`,
  );

  useEffect(() => {
    if (open) {
      fetchClientData();
    }
  }, [open]);

  const companiesArray = useMemo(
    () => companyData?.responseData?.data || [],
    [companyData],
  );

  const [updateLoading, setUpdateLoading] = useState(false);
  const [insertLoading, setInsertLoading] = useState(false);

  // * combine function for include holidays

  const handleInsertOrAddHolidays = async () => {
    try {
      const data = {
        clientId: selectedClient,
        loginName: login,
        screenType: screenTypeDD,
        excludeDays: weekly,
      };
      const filteredRecords = insertStatus2.filter((item) => item.login !== "");
      const dataForAdd = filteredRecords.map((item) => ({
        clientId: selectedClient,
        loginName: item.login,
        screenType: item.entityType,
        excludeDays: item.weekly,
      }));

      if (openedFromWhere === "edit" && weekly.length === 0) return;
      const response = await axiosInstance.post(
        "/updateHolidayFlag",
        openedFromWhere === "edit" ? [data] : dataForAdd,
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data?.processStatus.message);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleSave = async () => {
    try {
      setUpdateLoading(true);

      const removedSlots = initialState?.timeStamps?.filter(
        (stamp) => !timeStamps.includes(stamp),
      );

      const addedSlots = timeStamps.filter(
        (stamp) => !initialState.timeStamps.includes(stamp),
      );

      const hasSlotChanges = removedSlots.length > 0 || addedSlots.length > 0;

      // Check if there are any changes
      const hasReportChanges =
        fetchedRow?.sendReport !== report.sendReport ||
        fetchedRow?.lastReport !== report.lastReport;

      const hasActiveChanges = fetchedRow?.active !== active;

      const hasFrequencyChanges = initialState.every !== every;

      const hasAnyChanges =
        hasSlotChanges ||
        hasReportChanges ||
        hasActiveChanges ||
        hasFrequencyChanges;

      // Return early if no changes
      if (!hasAnyChanges && Object.keys(modifiedData).length === 0) {
        setUpdateLoading(false);
        return;
      }

      const requestData = {
        clientId: selectedClient,
        loginName: login,
      };

      if (fetchedRow?.sendReport !== report.sendReport) {
        // requestData.isSendReport = yesNoToBoolean(report.sendReport);
        requestData.isSendReport = report.sendReport;
      }
      if (fetchedRow?.lastReport !== report.lastReport) {
        // requestData.isIncludeReport = yesNoToBoolean(report.lastReport);
        requestData.isIncludeReport = report.lastReport;
      }
      if (fetchedRow?.active !== active) {
        // requestData.isActive = yesNoToBoolean(active);
        requestData.isActive = active;
      }

      if (screenTypeDD) {
        requestData.entityType = screenTypeDD;
      }
      if (initialState.every !== every || hasSlotChanges) {
        requestData.frequency = every;
      }

      const data = Object.keys(modifiedData)
        .map((item) => {
          const { slotUpdates, companyUpdates, weeklyUpdates } =
            modifiedData[item];

          let update = {
            //  ...requestData,
            entityType: item,
          };

          if (slotUpdates && slotUpdates.length > 0) {
            update.slots = slotUpdates.map((slot) => ({
              time: slot.time,
              isActive: slot.isActive ? "Yes" : "No",
            }));
          }

          if (companyUpdates && companyUpdates.length > 0) {
            update.companies = companyUpdates.map((company) => ({
              companyId: company.companyId,
              isActive: company.isActive ? "Yes" : "No",
            }));
          }

          if (weeklyUpdates && weeklyUpdates.length > 0) {
            update.weeklyUpdates = weeklyUpdates;
          }

          return Object.keys(update).length > 0 ? update : null;
        })
        .filter(Boolean);

      const SlotOrCompanyObj = data.length ? data[0] : {};

      const requestDataInDict = {
        ...requestData,
        ...SlotOrCompanyObj,
      };

      const response = await axiosInstance.post(
        `/updateMailerScheduler`,
        requestDataInDict,
      );

      if (response.data.processStatus.statusCode === 1) {
        setInitialState(null);
        setFetchedRow(null);
        setModifiedData([]);
        setScreenTypeDD("print");
        setSelectedClient("");
        setSelectedCompany([]);
        setEvery("Daily");
        setTimeStamps([]);
        setReport({
          sendReport: "No",
          lastReport: "No",
        });
        setLogin("");
        fetchScheduleData();
        toast(`Schedule updated successfully`);
      } else {
        toast(` ${response.data.processStatus.message} Schedule not updated.`);
      }
    } catch (error) {
      toast("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleInsert = async () => {
    try {
      setInsertLoading(true);
      const client = await clientsArray.find(
        (client) => client.clientId === selectedClient,
      );

      if (!client) {
        toast.error("Selected client not found.");
        setInsertLoading(false);
        return;
      }

      // Filter out objects that have any missing fields
      const preparedData = insertStatus
        .map((item) => ({
          ...item,
          clientId: client.clientId,
          clientName: client.clientName,
        }))
        .filter((item) => {
          const isValid =
            item.entityType &&
            item.companyIds?.length > 0 &&
            item.slots?.length > 0 &&
            item.loginName &&
            item.frequency &&
            item.updateType &&
            item.clientId &&
            item.clientName;

          // Warn for any invalid item being removed
          if (!isValid) {
            console.log(`Removed an entry due to missing fields.`);
          }

          return isValid;
        });

      if (!preparedData.length) {
        toast.error(
          "No valid entries to insert. All were removed due to missing fields.",
        );
        setInsertLoading(false);
        return;
      }

      const requestData = {
        data: preparedData,
      };

      const response = await axiosInstance.post(
        `/insertMailerSchedule`,
        requestData,
      );

      if (response.data.processStatus.statusCode === 1) {
        setInsertStatus([
          [
            {
              entityType: "print",
              // companyIds: [],
              // isSendReport: false,
              // isIncludeReport: false,
              slots: [],
              loginName: "",
              frequency: "Daily",
              updateType: "I",
            },
            {
              entityType: "online",
              // companyIds: [],
              // isSendReport: false,
              // isIncludeReport: false,
              slots: [],
              loginName: "",
              frequency: "Daily",
              updateType: "I",
            },
            {
              entityType: "both",
              // companyIds: [],
              // isSendReport: false,
              // isIncludeReport: false,
              slots: [],
              loginName: "",
              frequency: "Daily",
              updateType: "I",
            },
            {
              entityType: "magazine",
              // companyIds: [],
              // isSendReport: false,
              // isIncludeReport: false,
              slots: [],
              loginName: "",
              frequency: "Daily",
              updateType: "I",
            },
          ],
        ]);
        setScreenTypeDD("print");
        setSelectedClient("");
        setSelectedCompany([]);
        setEvery("Daily");
        setTimeStamps([]);
        setReport({
          sendReport: "No",
          lastReport: "No",
        });
        setLogin("");

        handleClose();
        handleFetch();
        toast(`${response.data.processStatus.message}`);
      } else {
        toast(`Something went wrong.`);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setInsertLoading(false);
    }
  };

  const handleAllClose = () => {
    handleClose();
    setModifiedData([]);
    setScreenTypeDD("print");
    setSelectedClient("");
    setSelectedCompany([]);
    setEvery("Daily");
    setWeekly([]);
    setTimeStamps([]);
    setReport({
      sendReport: "",
      lastReport: "",
    });
    setActive("");
    setInitialState(null);
    setLogin("");
    setLoginNames([]);
    setFetchedRow(null);
    setInsertStatus([
      {
        entityType: "print",
        // companyIds: [],
        // isSendReport: false,
        // isIncludeReport: false,
        slots: [],
        loginName: "",
        frequency: "Daily",
        updateType: "I",
      },
      {
        entityType: "online",
        // companyIds: [],
        // isSendReport: false,
        // isIncludeReport: false,
        slots: [],
        loginName: "",
        frequency: "Daily",
        updateType: "I",
      },
      {
        entityType: "both",
        // companyIds: [],
        // isSendReport: false,
        // isIncludeReport: false,
        slots: [],
        loginName: "",
        frequency: "Daily",
        updateType: "I",
      },
      {
        entityType: "magazine",
        // companyIds: [],
        // isSendReport: false,
        // isIncludeReport: false,
        slots: [],
        loginName: "",
        frequency: "Daily",
        updateType: "I",
      },
    ]);
    setInsertStatus2([
      {
        entityType: "print",
        login: "",
        weekly: "",
      },
      {
        entityType: "online",
        login: "",
        weekly: "",
      },
      {
        entityType: "both",
        login: "",
        weekly: "",
      },
      {
        entityType: "magazine",
        login: "",
        weekly: "",
      },
    ]);
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={handleAllClose}
      size="md"
      title={`${openedFromWhere === "add" ? "Add" : "Edit"} Item`}
      showCloseIcon
    >
      {openedFromWhere === "add" && (
        <Typography
          variant="body2"
          color={"GrayText"}
          fontSize={"0.7em"}
          textAlign={"right"}
        >
          *All fields are required.
        </Typography>
      )}

      <FormControl size="small" fullWidth sx={{ mt: 1 }}>
        <InputLabel id="client-select" sx={{ color: "text.secondary" }}>
          Client
        </InputLabel>
        <Select
          labelId="client-select"
          id="client-select"
          label="Client"
          disabled={openedFromWhere === "edit"}
          value={
            clientsArray.find((c) => String(c.clientId) === String(row?.id))
              ?.clientId ?? selectedClient
          }
          onChange={(e) => setSelectedClient(e.target.value)}
          size="small"
          fullWidth
          inputProps={{ "aria-label": "Without label" }}
          sx={{ fontSize: "0.8em" }}
        >
          <MenuItem value="" sx={{ fontSize: "0.8em" }}>
            <em>Client</em>
          </MenuItem>
          {clientsArray.map((client) => (
            <MenuItem
              key={client.clientId}
              value={client.clientId}
              sx={{ fontSize: "0.8em" }}
              disabled={
                openedFromWhere === "add" && clientIds.includes(client.clientId)
              }
            >
              {client.clientName}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Box mt={1}>
        <CustomMultiSelect
          title="Company"
          dropdownWidth={"100%"}
          dropdownToggleWidth={"100%"}
          keyId="companyId"
          keyName="companyName"
          options={companiesArray || []}
          selectedItems={selectedCompany}
          setSelectedItems={setSelectedCompany}
          isIncreased={false}
          height={35}
        />
      </Box>

      <MailerInfoDisplay
        mailerInfo={mailerInfo}
        mailerLogicOptions={mailerLogicOptions || []}
        mailerFormatOptions={mailerFormatOptions || []}
      />

      <Divider sx={{ my: 1 }} />
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Typography width={150}>
          Send report even if no new results were found:
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: 120,
            p: "10px 20px",
            borderRadius: 20,
          }}
        >
          <Switch
            checked={report.sendReport === "Yes"}
            onChange={(e) =>
              setReport((prev) => ({
                ...prev,
                sendReport: e.target.checked ? "Yes" : "No",
              }))
            }
            sx={{
              "& .MuiSwitch-thumb": { width: 22, height: 22 },
              "& .MuiSwitch-track": { borderRadius: 20 },
            }}
          />
        </Box>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Typography width={150}>
          Only include new results since last report:
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: 120,
            p: "10px 20px",
            borderRadius: 20,
            mt: 0.75,
          }}
        >
          <Switch
            checked={report.lastReport === "Yes"}
            onChange={(e) =>
              setReport((prev) => ({
                ...prev,
                lastReport: e.target.checked ? "Yes" : "No",
              }))
            }
            sx={{
              "& .MuiSwitch-thumb": { width: 22, height: 22 },
              "& .MuiSwitch-track": { borderRadius: 20 },
            }}
          />
        </Box>
      </Box>

      <Tabs
        value={screenTypeDD}
        onChange={handleChange}
        variant="fullWidth"
        textColor="primary"
        indicatorColor="primary"
        aria-label="small tabs"
        sx={{ minHeight: "32px", mt: 1 }}
      >
        <Tab
          icon={<PrintRounded fontSize="small" />}
          iconPosition="start"
          label="Print"
          value="print"
          sx={{ minHeight: "32px", fontSize: "0.8rem" }}
        />
        <Tab
          icon={<LanguageRounded fontSize="small" />}
          iconPosition="start"
          label="Online"
          value="online"
          sx={{ minHeight: "32px", fontSize: "0.8rem" }}
        />
        <Tab
          icon={<AllInclusiveRounded fontSize="small" />}
          iconPosition="start"
          label="Both"
          value="both"
          sx={{ minHeight: "32px", fontSize: "0.8rem" }}
        />
        <Tab
          icon={<MenuBookRounded fontSize="small" />}
          iconPosition="start"
          label="Magazine"
          value="magazine"
          sx={{ minHeight: "32px", fontSize: "0.8rem" }}
        />
      </Tabs>

      <Box mt={1}>
        <CustomSingleSelect
          dropdownToggleWidth={"100%"}
          dropdownWidth={"100%"}
          keyId="loginName"
          keyName="loginName"
          options={loginNames}
          selectedItem={login}
          setSelectedItem={setLogin}
          title="Login"
          height={35}
        />
      </Box>

      <Box mt={1}>
        <YesOrNo
          classes={classes}
          mapValue={["Daily"]}
          placeholder="Every"
          value={every}
          setValue={setEvery}
        />
      </Box>
      <Box mt={0.5}>
        <CustomMultiSelect
          title="Time stamp"
          dropdownWidth={"100%"}
          dropdownToggleWidth={"100%"}
          keyId="id"
          keyName="timestamp"
          options={timeStampData}
          selectedItems={timeStamps}
          setSelectedItems={setTimeStamps}
          isIncreased={false}
          height={35}
        />
      </Box>

      {openedFromWhere === "add" && <Divider sx={{ my: 1 }} />}

      <Box mt={1}>
        <CustomMultiSelect
          dropdownToggleWidth={"100%"}
          dropdownWidth={"100%"}
          keyId="id"
          keyName="name"
          options={weeklyDays}
          selectedItems={weekly}
          setSelectedItems={setWeekly}
          title="Exclude Days"
          height={35}
        />
      </Box>

      {openedFromWhere === "edit" && (
        <Box
          sx={{
            p: 0.5,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 1,
            mt: 1.25,
            "&:hover": {
              bgcolor: "action.hover",
              borderColor: "primary.main",
              cursor: "pointer",
            },
          }}
        >
          <FormControl component="fieldset">
            <FormControlLabel
              control={
                <Checkbox
                  checked={active === "Yes"}
                  onChange={handleCheckboxChange}
                  color="primary"
                />
              }
              label="Active"
            />
          </FormControl>
        </Box>
      )}
      <Divider sx={{ mt: 1.5, mb: 1 }} />
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
        <Button onClick={handleAllClose} size="small" variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={async () => {
            if (openedFromWhere === "edit") {
              await handleSave();
              if (initialState?.weekly !== (weekly === "Yes" ? "Y" : "N")) {
                await handleInsertOrAddHolidays();
              }
            } else {
              await handleInsert();
              await handleInsertOrAddHolidays();
            }
          }}
          size="small"
          color="primary"
          variant={insertLoading || updateLoading ? "outlined" : "contained"}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          {(insertLoading || updateLoading) && <CircularProgress size="1em" />}
          Save
        </Button>
      </Box>
    </BaseSlideModal>
  );
};

EditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  openedFromWhere: PropTypes.string.isRequired,
  row: PropTypes.object,
  handleFetch: PropTypes.func,
  clientIds: PropTypes.array,
};

export default EditDialog;
