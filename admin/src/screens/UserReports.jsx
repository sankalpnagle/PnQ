import { Box, Tabs, Tab, Paper } from "@mui/material";
import SearchFilters from "../screen-components/user-reports/SearchFilters";
import UserReportGrid from "../screen-components/user-reports/UserReportGrid";
import MonthlyQC2Report from "../screen-components/user-reports/MonthlyQC2Report";
import PublicationSearchFilters from "../screen-components/user-reports/PublicationSearchFilters";
import PublicationReportGrid from "../screen-components/user-reports/PublicationReportGrid";
import CityWiseSearchFilters from "../screen-components/user-reports/CityWiseSearchFilters";
import CityWiseReportGrid from "../screen-components/user-reports/CityWiseReportGrid";
import BaseToolbar from "../@core/MUI-Core/BaseToolBar";
import { useApiQuery } from "../hooks/useApiQuery";
import { useState, useMemo } from "react";
import { getUserReports } from "../api/userReports/userReports";
import { getPublicationReports } from "../api/userReports/publicationReports";
import { getCityWiseReports } from "../api/userReports/cityWiseReports";
import { formatMediaDate } from "../utils/formatMediaDate";
import { istToUtcISO } from "../screen-components/user-reports/helpers";
import useDropdowns from "../hooks/useDropdowns";

// Tab configuration - easily add new tabs here
const TABS = [
  { value: "qc", label: "QC Reports" },
  { value: "publication", label: "Publication Reports" },
  { value: "cityWise", label: "City Wise Reports" },
];

const UserReports = () => {
  const [activeTab, setActiveTab] = useState("qc");
  const { cityArray } = useDropdowns();

  // QC Reports state
  const [qcFormFields, setQcFormFields] = useState({
    startDate: istToUtcISO(3, 30),
    endDate: istToUtcISO(10, 30),
    qcType: "qc1",
    reportType: "both",
    showCopy: "NO",
    periodType: "Daily",
  });
  const [selectedUser, setSelectedUser] = useState([]);

  // Publication Reports state
  const [publicationFormFields, setPublicationFormFields] = useState({
    startDate: istToUtcISO(0, 0),
    endDate: istToUtcISO(23, 59),
    page: "",
  });
  const [selectedPublications, setSelectedPublications] = useState([]);
  const [selectedPubGroups, setSelectedPubGroups] = useState([]);
  const [selectedPubTypes, setSelectedPubTypes] = useState([]);
  const [selectedEditionTypes, setSelectedEditionTypes] = useState([]);

  // City Wise Reports state
  const [cityWiseFormFields, setCityWiseFormFields] = useState({
    startDate: istToUtcISO(0, 0),
    endDate: istToUtcISO(23, 59),
  });
  const [selectedCities, setSelectedCities] = useState([]);

  // QC Reports query
  const {
    data: qcReports = {},
    isLoading: qcLoading,
    refetch: refetchQc,
  } = useApiQuery({
    key: "userReports",
    apiFn: getUserReports,
    params: {
      ...qcFormFields,
      startDate: formatMediaDate(qcFormFields.startDate, "online"),
      endDate: formatMediaDate(qcFormFields.endDate, "online"),
      userIds: selectedUser.join(","),
    },
    enabled: false,
  });

  // Map city IDs to city names
  const cityNames = useMemo(() => {
    if (selectedCities.length === 0) return [];
    return selectedCities
      .map((cityId) => {
        const city = cityArray.find((c) => c.cityId === cityId);
        return city ? city.cityName : "";
      })
      .filter(Boolean);
  }, [selectedCities, cityArray]);



  // Publication Reports query
  const {
    data: publicationReports = {},
    isLoading: publicationLoading,
    refetch: refetchPublication,
  } = useApiQuery({
    key: "publicationReports",
    apiFn: getPublicationReports,
    params: {
      startDate: formatMediaDate(publicationFormFields.startDate, "online"),
      endDate: formatMediaDate(publicationFormFields.endDate, "online"),
      ...(selectedPublications.length > 0 && {
        publications: selectedPublications.join(","),
      }),
      ...(selectedPubGroups.length > 0 && {
        pubGroups: selectedPubGroups.join(","),
      }),
      ...(selectedPubTypes.length > 0 && {
        pubType: selectedPubTypes.join(","),
      }),
      ...(selectedEditionTypes.length > 0 && {
        editionType: selectedEditionTypes.join(","),
      }),
      ...(publicationFormFields.page && { page: publicationFormFields.page }),
    },
    enabled: false,
  });

  // City Wise Reports query
  const {
    data: cityWiseReports = {},
    isLoading: cityWiseLoading,
    refetch: refetchCityWise,
  } = useApiQuery({
    key: "cityWiseReports",
    apiFn: getCityWiseReports,
    params: {
      startDate: formatMediaDate(cityWiseFormFields.startDate, "print"),
      endDate: formatMediaDate(cityWiseFormFields.endDate, "print"),
      ...(cityNames.length > 0 && {
        cities: cityNames.join(","),
      }),
    },
    enabled: false,
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box
      p={2}
      display="flex"
      flexDirection="column"
      gap={2}
      slots={{ toolbar: BaseToolbar }}
    >
      <Paper variant="outlined">
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            "& .MuiTab-root": {
              fontWeight: 600,
              fontSize: "0.95rem",
            },
          }}
        >
          {TABS.map((tab) => (
            <Tab key={tab.value} label={tab.label} value={tab.value} />
          ))}
        </Tabs>
      </Paper>

      {activeTab === "qc" && (
        <>
          <SearchFilters
            formFields={qcFormFields}
            setFormFields={setQcFormFields}
            selectedUser={selectedUser}
            setSelectedUser={setSelectedUser}
            refetch={refetchQc}
            loading={qcLoading}
          />
          {qcFormFields.qcType === "qc2" &&
            qcFormFields.periodType === "Monthly" ? (
            <MonthlyQC2Report
              reports={qcReports}
              reportType={qcFormFields.reportType}
              loading={qcLoading}
              selectedUser={selectedUser}
            />
          ) : (
            <UserReportGrid
              loading={qcLoading}
              reports={qcReports}
              reportType={qcFormFields.reportType}
              qcType={qcFormFields.qcType}
              selectedUser={selectedUser}
            />
          )}
        </>
      )}

      {activeTab === "publication" && (
        <>
          <PublicationSearchFilters
            formFields={publicationFormFields}
            setFormFields={setPublicationFormFields}
            selectedPublications={selectedPublications}
            setSelectedPublications={setSelectedPublications}
            selectedPubGroups={selectedPubGroups}
            setSelectedPubGroups={setSelectedPubGroups}
            selectedPubTypes={selectedPubTypes}
            setSelectedPubTypes={setSelectedPubTypes}
            selectedEditionTypes={selectedEditionTypes}
            setSelectedEditionTypes={setSelectedEditionTypes}
            refetch={refetchPublication}
            loading={publicationLoading}
          />
          <PublicationReportGrid
            loading={publicationLoading}
            reports={publicationReports}
          />
        </>
      )}

      {activeTab === "cityWise" && (
        <>
          <CityWiseSearchFilters
            formFields={cityWiseFormFields}
            setFormFields={setCityWiseFormFields}
            selectedCities={selectedCities}
            setSelectedCities={setSelectedCities}
            refetch={refetchCityWise}
            loading={cityWiseLoading}
          />
          <CityWiseReportGrid
            loading={cityWiseLoading}
            reports={cityWiseReports}
          />
        </>
      )}
    </Box>
  );
};

export default UserReports;
