/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useEffect, lazy, Suspense, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Box } from "@mui/material";

// * third party import
import { Toaster } from "react-hot-toast";

// * comp & urls
import AutoTokenRefresh from "./auth/autoToken";
import MainNav from "./components/material-navbar";
import ArticleView from "./screens/unprotected/ArticleView";
import { ResearchContext } from "./context/ContextProvider";
import { checkUserAuthenticate } from "./auth/auth";
import axiosInstance from "../axiosConfig";
import { BRAND_COLORS } from "./constants/colors";
import Analytics from "./screens/Analytics";
import Home from "./screens/Home";
import Settings from "./screens/user/Settings";
import LinearIndeterminate from "./@core/LinearProgressBar";
import NotFound from "./screen-components/NotFound";
import { SnackProvider } from "./@core/providers/SnackProvider";
import useVersionCheck from "./hooks/useVersionCheck";
import Articles from "./screens/elastic-diagnose/Articles";

// Lazy load the routes
const Online = React.lazy(() => import("./screens/qc1/Online"));
const Print = React.lazy(() => import("./screens/qc1/Print"));
const PrintSimilarArticles = React.lazy(
  () => import("./screens/qc1/PrintSimilarArticles"),
);
const ResearchScreen = React.lazy(() => import("./screens/qc2/Online"));
const Qc2Print = React.lazy(() => import("./screens/qc2/Print"));
const Dump = React.lazy(() => import("./screens/Dump"));
const ManualUpload = React.lazy(() => import("./screens/ManualUpload"));
const NonTagged = React.lazy(() => import("./screens/NonTagged"));
const CopyArticles = React.lazy(() => import("./screens/CopyArticles"));
const OnlineMailSchedular = React.lazy(
  () => import("./screens/OnlineMailSchedular"),
);
const OnlineCompanySlicing = React.lazy(
  () => import("./screens/OnlineCompanySlicing"),
);
const WhatsAppContact = React.lazy(
  () => import("./screen-components/Whatsapp-contact/WhatsAppContact"),
);
const ClientMaster = React.lazy(() => import("./screens/ClientMaster"));
const BooleanKeyword = React.lazy(() => import("./screens/BooleanKeyword"));
const DeletePrintArticles = React.lazy(
  () => import("./screens/DeletePrintArticles"),
);
const MagazineStitch = React.lazy(() => import("./screens/MagazineStitch"));
const Master = React.lazy(() => import("./screens/Master"));
const SocialMedia = React.lazy(() => import("./screens/SocialMedia"));
const Login = lazy(() => import("./screens/Login"));
const Slicing = lazy(() => import("./screens/Slicing"));
const ManualSendmail = lazy(() => import("./screens/ManualSendmail"));
const AdhocUploadDump = lazy(() => import("./screens/AdhocUploadDump"));
const UserReports = lazy(() => import("./screens/UserReports"));
const GoogleSearchKeyword = lazy(() => import("./screens/GoogleSearchKeyword"));
const BackTrack = lazy(() => import("./screens/BackTrack"));
const BulkTagging = lazy(() => import("./screens/BulkTagging"));
const Workflows = lazy(() => import("./screens/Workflows"));
const EmailManagement = lazy(() => import("./screens/EmailManagement"));

function App() {
  // use version check to auto reload
  useVersionCheck(30000);
  const { setUserToken, screenPermissions, setScreenPermissions } =
    useContext(ResearchContext);

  const userToken = localStorage.getItem("user");
  const location = useLocation();
  const [permissions, setPermissions] = useState({
    online: false,
    print: false,
    dump: false,
    manual: false,
    nonTagged: false,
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
    magazineStitch: false,
    master: false,
    socialMedia: false,
    superUser: false,
    slicing: false,
    manualSendMail: false,
    adhocUploadDump: false,
    userReports: false,
    googleSearchKeyword: false,
    backtrack: false,
    bulkTagging: false,
    elasticArticles: false,
    workflows: false,
    emailManagement: false,
  });
  const [loading, setLoading] = useState(false);

  // * set theme color
  useEffect(() => {
    const savedColor = localStorage.getItem("theme");
    if (savedColor) {
      document.documentElement.style.setProperty("--primary-color", savedColor);
    } else {
      document.documentElement.style.setProperty(
        "--primary-color",
        BRAND_COLORS.PRIMARY,
      );
      localStorage.setItem("theme", BRAND_COLORS.PRIMARY);
    }
  }, []);

  useEffect(() => {
    const getPermission = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(`/auth/refreshPermissions`);

        const screen_access = response.data.result;
        sessionStorage.setItem("prmsn", JSON.stringify(screen_access));
        const permissionData = sessionStorage.getItem("prmsn");

        if (permissionData) {
          const parsedPermissions = JSON.parse(permissionData);

          const result = parsedPermissions.reduce((acc, obj) => {
            acc[obj.screenId] = obj.permission;
            return acc;
          }, {});

          setScreenPermissions(result);
        }
      } catch (error) {
        if (error) {
          localStorage.removeItem("user");
        }
      } finally {
        setLoading(false);
      }
    };
    if (userToken) {
      getPermission();
    }
  }, [userToken]);

  useEffect(() => {
    setPermissions({
      online: screenPermissions["Online-QC2"],
      print: screenPermissions["Print-QC2"],
      dump: screenPermissions?.Dump,
      manual: screenPermissions["Manual-upload"],
      nonTagged: screenPermissions["Non-Tagged"],
      Analytics: screenPermissions.Analytics,
      onlineQC1: screenPermissions["QC1-Online"],
      printQc1: screenPermissions["QC1-Print"],
      clientBasketCityPublication:
        screenPermissions.ClientBasketCityPublication,
      PrintSimilarArticles: screenPermissions["PrintSimilarArticles"],
      copyArticles: screenPermissions.CopyArticles,
      mailerSchedular: screenPermissions["MailerScheduler"],
      companySlicing: screenPermissions.CompanySlicing,
      whatsappContact: screenPermissions.WhatsappContact,
      clientMaster: screenPermissions.ClientMaster,
      booleanKeyword: screenPermissions.BooleanKeyword,
      deletePrintArticles: screenPermissions.DeletePrintArticles,
      magazineStitch: screenPermissions.MagazineStitch,
      master: screenPermissions.Master,
      socialMedia: screenPermissions.SocialMedia,
      superUser: screenPermissions.SuperUser,
      clusterMaster: screenPermissions.ClusterMaster,
      slicing: screenPermissions.Slicing,
      manualSendMail: screenPermissions.ManualSendMail,
      adhocUploadDump: screenPermissions.AdhocUploadDump,
      userReports: screenPermissions.UserReports,
      googleSearchKeyword: screenPermissions.GoogleSearchKeyword,
      backtrack: screenPermissions.BackTrack,
      bulkTagging: screenPermissions.BulkTagging,
      elasticArticles: screenPermissions.ElasticArticles,
      workflows: screenPermissions.Workflows,
      emailManagement: screenPermissions.EmailManagement,
    });
  }, [screenPermissions]);

  useEffect(() => {
    checkUserAuthenticate(setUserToken);
  }, [setUserToken]);

  const isArticleView = location.pathname.startsWith("/articleView");

  const createProtectedRoute = (path, element, permission, loading) => {
    return (
      <Route
        key={path}
        path={path}
        element={
          permission ? (
            element
          ) : loading ? (
            <LinearIndeterminate />
          ) : (
            <NotFound />
          )
        }
      />
    );
  };

  return (
    <Box
      sx={{
        backgroundColor: "background.default",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <SnackProvider>
        <Toaster position="bottom-right" reverseOrder={false} />
        {!isArticleView && (
          <Box
            component={"nav"}
            sx={{ position: "sticky", top: 0, zIndex: 50 }}
          >
            <MainNav />
          </Box>
        )}
        <AutoTokenRefresh />

        <Suspense fallback={<LinearIndeterminate />}>
          <Routes>
            {userToken ? (
              <>
                <Route path="/" exact element={<Home />} />

                {/* QC1 routes */}
                {createProtectedRoute(
                  "/qc1/online",
                  <Online />,
                  permissions.onlineQC1,
                  loading,
                )}
                {createProtectedRoute(
                  "/qc1/print",
                  <Print />,
                  permissions.printQc1,
                  loading,
                )}
                {createProtectedRoute(
                  "/qc1/print-similar-articles",
                  <PrintSimilarArticles />,
                  permissions.PrintSimilarArticles,
                  loading,
                )}

                {/* QC2 routes */}
                {createProtectedRoute(
                  "/qc2/online",
                  <ResearchScreen />,
                  permissions.online,
                  loading,
                )}
                {createProtectedRoute(
                  "/qc2/print",
                  <Qc2Print />,
                  permissions.print,
                  loading,
                )}

                {/* Other routes */}
                {createProtectedRoute(
                  "/dump",
                  <Dump />,
                  permissions.dump,
                  loading,
                )}
                {createProtectedRoute(
                  "/manual-upload",
                  <ManualUpload />,
                  permissions.manual,
                  loading,
                )}
                {createProtectedRoute(
                  "/non-tagged",
                  <NonTagged />,
                  permissions.nonTagged,
                  loading,
                )}
                {createProtectedRoute(
                  "/analytics",
                  <Analytics />,
                  permissions.Analytics,
                  loading,
                )}
                {createProtectedRoute(
                  "/copy-articles",
                  <CopyArticles />,
                  permissions.copyArticles,
                  loading,
                )}
                {createProtectedRoute(
                  "/online-mailer-schedular",
                  <OnlineMailSchedular />,
                  permissions.mailerSchedular,
                  loading,
                )}
                {createProtectedRoute(
                  "/company-slicing",
                  <OnlineCompanySlicing />,
                  permissions.companySlicing,
                  loading,
                )}
                {createProtectedRoute(
                  "/whatsapp-contact",
                  <WhatsAppContact />,
                  permissions.whatsappContact,
                  loading,
                )}
                {createProtectedRoute(
                  "/client-master",
                  <ClientMaster />,
                  permissions.clientMaster,
                  loading,
                )}
                {createProtectedRoute(
                  "/boolean-keyword",
                  <BooleanKeyword />,
                  permissions.booleanKeyword,
                  loading,
                )}
                {createProtectedRoute(
                  "/delete-print-articles",
                  <DeletePrintArticles />,
                  permissions.deletePrintArticles,
                  loading,
                )}
                {createProtectedRoute(
                  "/magazine-stitch",
                  <MagazineStitch />,
                  permissions.magazineStitch,
                  loading,
                )}
                {createProtectedRoute(
                  "/masters",
                  <Master />,
                  permissions.master,
                  loading,
                )}
                {createProtectedRoute(
                  "/social-media",
                  <SocialMedia />,
                  permissions.socialMedia,
                  loading,
                )}
                {createProtectedRoute(
                  "/slicing",
                  <Slicing />,
                  permissions.slicing,
                  loading,
                )}

                {createProtectedRoute(
                  "/manual-send-mail",
                  <ManualSendmail />,
                  permissions.manualSendMail,
                  loading,
                )}

                {createProtectedRoute(
                  "/adhoc-upload-dump",
                  <AdhocUploadDump />,
                  permissions.adhocUploadDump,
                  loading,
                )}
                {createProtectedRoute(
                  "/reports",
                  <UserReports />,
                  permissions.userReports,
                  loading,
                )}
                {createProtectedRoute(
                  "/google-search-keyword",
                  <GoogleSearchKeyword />,
                  permissions.googleSearchKeyword,
                  loading,
                )}
                {createProtectedRoute(
                  "/backtrack",
                  <BackTrack />,
                  permissions.backtrack,
                  loading,
                )}
                {createProtectedRoute(
                  "/bulk-tagging",
                  <BulkTagging />,
                  permissions.bulkTagging,
                  loading,
                )}
                {createProtectedRoute(
                  "/elastic/articles",
                  <Articles />,
                  permissions.elasticArticles,
                  loading,
                )}
                {createProtectedRoute(
                  "/workflows",
                  <Workflows />,
                  permissions.workflows,
                  loading,
                )}
                {createProtectedRoute(
                  "/email-management",
                  <EmailManagement />,
                  permissions.emailManagement,
                  loading,
                )}

                <Route path="/user/settings" element={<Settings />} />
              </>
            ) : (
              <Route path="login" element={<Login />} />
            )}
            <Route
              path="/articleView/download-file/:id"
              element={<ArticleView />}
            />
            <Route path="*" element={userToken ? <NotFound /> : <Login />} />
          </Routes>
        </Suspense>
      </SnackProvider>
    </Box>
  );
}

export default App;
