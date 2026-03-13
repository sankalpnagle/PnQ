import {
  createContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import { url_local, url_mongo } from "../constants/baseUrl";

export const ResearchContext = createContext(null);

const ContextProvider = ({ children }) => {
  const [screenPermissions, setScreenPermissions] = useState({
    "Online-QC2": false,
    "Print-QC2": false,
    Dump: false,
    "Manual-upload": false,
    "Non-Tagged": false,
    Analytics: false,
    onlineQC1: false,
    printQc1: false,
    clientBasketCityPublication: false,
    PrintSimilarArticles: false,
    copyArticles: false,
    mailerSchedular: false,
    companySlicing: false,
    whatsappContact: false,
    clientMaster: false,
    clusterMaster: false,
    booleanKeyword: false,
    deletePrintArticles: false,
    cityMaster: false,
    companyMaster: false,
    publicationGroupMaster: false,
    publicationMaster: false,
    stateMaster: false,
    countryMaster: false,
    userMaster: false,
    industryMaster: false,
    Master: false,
    holidayMaster: false,
    socialMedia: false,
    superUser: false,
    slicing: false,
    manualSendMail: false,
    adhocUploadDump: false,
    userReports: false,
    bulkTagging: false,
    elasticArticle: false,
    ExcelCollation: false, // Added for Excel Collation menu item
    EmailManagement: false, // Added for Email Management menu item
  });
  const [permissionLoading, setPermissionLoading] = useState(false);

  const navigate = useNavigate();
  // auto logout
  const [logoutTimer, setLogoutTimer] = useState(null);
  const [userToken, setUserToken] = useState("");
  // state for the login component
  const [researchOpen, setResearchOpen] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  // for logout timer
  const [timerId, setTimerId] = useState(null);
  // loading state while fetching tableData
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  const nextDay = new Date(currentDate.getTime() + 24 * 60 * 60 * 1000);
  const formattedDate = new Date(
    currentDate.getTime() - currentDate.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");
  const formattedNextDay = new Date(
    nextDay.getTime() - nextDay.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");

  const [fromDate, setFromDate] = useState(formattedDate);
  const [dateNow, setDateNow] = useState(formattedNextDay);
  // dates end
  // pagination
  const [pageNumber, setPageNumber] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(600);

  const [showTableData, setShowTableData] = useState(false);

  const [unsavedChanges, setUnsavedChanges] = useState(false);
  // qc2print
  const [qc2Open, setQc2Open] = useState(false);
  const [qc2PrintTableData, setQc2PrintTableData] = useState([]);
  const [fetchAfterSave, setFetchAfterSave] = useState(false);

  // unprotected route
  const [isValidNavigation, setIsValidNavigation] = useState(false);
  //  * bring
  const [keepMeBack, setKeepMeBack] = useState(true);

  const handleLogout = useCallback(async () => {
    // const token = localStorage.getItem("user");

    // try {
    //   await axios.post(
    //     `${url_mongo}/auth/logout`,
    //     {},
    //     {
    //       headers: { Authorization: `Bearer ${token}` },
    //     }
    //   );
    // } catch (e) {
    //   console.error(e.message);
    // } finally {
    //   if (logoutTimer) {
    //     clearTimeout(logoutTimer);
    //   }
    setUserToken("");
    localStorage.removeItem("user");
    localStorage.removeItem("isDMP");
    setUnsavedChanges(false);
    setPageNumber(1);
    navigate("/login");
    // }
  }, [logoutTimer, navigate]);

  useEffect(() => {
    const permissionData = sessionStorage.getItem("prmsn");

    if (permissionData) {
      try {
        const raw = JSON.parse(permissionData);
        const parsedPermissions = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.permissions)
            ? raw.permissions
            : [];

        if (parsedPermissions.length) {
          const mappedPermissions = parsedPermissions.reduce((acc, obj) => {
            if (obj && obj.screenId != null) {
              acc[obj.screenId] = obj.permission;
            }
            return acc;
          }, {});
          setScreenPermissions((prev) => ({ ...prev, ...mappedPermissions }));
        }
      } catch (e) {
        // invalid JSON, ignore and keep default permissions
        // console.error("Failed to parse permissions:", e);
      }
    }
  }, []);

  useEffect(() => {
    // Listen for changes to fullscreen state
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    // Cleanup the event listener on component unmount
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      screenPermissions,
      setScreenPermissions,
      permissionLoading,
      setPermissionLoading,
      handleLogout,
      researchOpen,
      setResearchOpen,
      setLogoutTimer,
      name,
      setName,
      password,
      setPassword,
      setUserToken,
      userToken,
      timerId,
      setTimerId,
      fromDate,
      setFromDate,
      dateNow,
      setDateNow,
      showTableData,
      setShowTableData,
      // data saved or not
      unsavedChanges,
      setUnsavedChanges,
      // Pagination
      pageNumber,
      setPageNumber,
      recordsPerPage,
      setRecordsPerPage,
      // qc2print
      qc2Open,
      setQc2Open,
      qc2PrintTableData,
      setQc2PrintTableData,
      fetchAfterSave,
      setFetchAfterSave,
      // unprotected route
      isValidNavigation,
      setIsValidNavigation,
      keepMeBack,
      setKeepMeBack,
      isFullscreen,
    }),
    [
      screenPermissions,
      permissionLoading,
      handleLogout,
      researchOpen,
      setResearchOpen,
      setLogoutTimer,
      name,
      setName,
      password,
      setPassword,
      setUserToken,
      userToken,
      timerId,
      setTimerId,
      fromDate,
      setFromDate,
      dateNow,
      setDateNow,
      showTableData,
      setShowTableData,
      unsavedChanges,
      setUnsavedChanges,
      pageNumber,
      setPageNumber,
      recordsPerPage,
      setRecordsPerPage,
      qc2Open,
      setQc2Open,
      qc2PrintTableData,
      setQc2PrintTableData,
      fetchAfterSave,
      setFetchAfterSave,
      isValidNavigation,
      setIsValidNavigation,
      keepMeBack,
      setKeepMeBack,
      isFullscreen,
    ]
  );

  return (
    <ResearchContext.Provider value={contextValue}>
      {children}
    </ResearchContext.Provider>
  );
};

ContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ContextProvider;
