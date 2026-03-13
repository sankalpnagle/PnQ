/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useEffect, useState } from "react";
import axiosInstance from "../../../axiosConfig";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import toast from "react-hot-toast";
import { ResearchContext } from "../../context/ContextProvider";

// * constants
import {
  dateTypes,
  qc2Array,
  qc1ArrayWithPartially,
  classifications,
} from "../../constants/dataArray";

// * utility
import { mapBinaryToYesNoAll } from "../../utils/mapBinaryToYesNoAll";
import { getValueByTitle } from "../../utils/getQc3ValueUsingTitle";

import Datetype from "../../components/research-dropdowns/Datetype";
import Qc1All from "../../components/research-dropdowns/Qc1All";
import Qc2All from "../../components/research-dropdowns/Qc2All";
import Languages from "../../components/research-dropdowns/Languages";
import useCountryMaster from "../../hooks/useCountryMaster";
import useClientCountries from "../../hooks/useClientCountries";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import YesOrNo from "../../@core/YesOrNo";
import CustomTextField from "../../@core/CutsomTextField";
import GlobalFilter from "../../@core/global-filter/GlobalFilter";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import useSettings from "../../hooks/useSettings";
import CheckboxComp from "../../@core/checkbox/Checkbox";
import useStore from "../../store/store";
import { Clear, Search } from "@mui/icons-material";
import useStyles from "../../hooks/useMuiGeneric";
import { formattedDate, formattedNextDay } from "../../constants/dates";
import CompanyCaution from "../../@core/CompanyCaution";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import { formatMediaDate } from "../../utils/formatMediaDate";

// * lazy
const ResearchTable = React.lazy(
  () => import("../../components/research-components/ResearchTable"),
);
const CompanyList = React.lazy(
  () => import("../../screen-components/qc1/components/CompanyList"),
);

const ResearchScreen = () => {
  const classes = useStyles();
  const { selectedClient: myClient, priorityClients, dates } = useSettings();
  const { fromDate, setFromDate, dateNow, setDateNow, unsavedChanges } =
    useContext(ResearchContext);
  const [companies, setCompanies] = useState([]);
  const [clientId, setClientId] = useState("");

  //languages
  const [language, setLanguage] = useState([]);
  const [country, setCountry] = useState([]);
  const [isImage, setIsImage] = useState(0);
  const [isVideo, setIsVideo] = useState(0);
  const [dateType, setDateType] = useState("article");
  const [qc1done, setQc1done] = useState(2);
  const [qc2done, setQc2done] = useState("0");
  const [qc1by, setQc1by] = useState("");
  const [qc2by, setQc2by] = useState("");
  const [tableDataLoading, setTableDataLoading] = useState(false);
  const [qc3, setQc3] = useState("");
  const [searchSocialFeed, setSearchSocialFeed] = useState("");
  const [classification, setClassification] = useState("");

  const { usersData: users, fetchUsersData } = useStore();
  const { countries: countryOptions } = useCountryMaster();
  const { clientCountryIds } = useClientCountries(clientId);

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  // main data
  const [tableData, setTableData] = useState([]);

  // * setting up global client
  useEffect(() => {
    if (myClient) {
      setClientId(myClient.clientId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (dates?.startDate && dates?.endDate) {
      setFromDate(dates?.startDate);
      setDateNow(dates?.endDate);
    }
  }, []);

  // Auto-select countries when clientWiseCountries API responds
  useEffect(() => {
    if (clientCountryIds.length) {
      setCountry(clientCountryIds);
    } else if (clientId) {
      setCountry([]);
    }
  }, [clientCountryIds]);

  // function that can transfer text to number(its not generic)
  function getQc2Status(qc2done) {
    let result;
    switch (qc2done) {
      case 2:
        result = "ALL";
        break;
      case "0":
        result = "N";
        break;
      case 1:
        result = "Y";
        break;
      default:
        result = undefined;
    }
    return result;
  }

  // function to search main data
  const handleSearch = async (e) => {
    e?.preventDefault();

    if (!clientId) {
      toast.warn("Please select a client.", { autoClose: 3000 });
      return;
    }

    if (unsavedChanges) {
      toast.error("You might be missing to save", { autoClose: 3000 });
      return;
    }

    setTableDataLoading(true);

    try {
      let params = {
        clientId,
        dateType,
        fromDate: formatMediaDate(fromDate, "online"),
        toDate: formatMediaDate(dateNow, "online"),
      };

      const conditions = [
        {
          condition: companies.length,
          property: "companyIds",
          value: companies.join(","),
        },
        {
          condition: qc1done,
          property: "isQc1",
          value: mapBinaryToYesNoAll(qc1done),
        },
        { condition: qc2done, property: "isQc2", value: getQc2Status(qc2done) },
        { condition: qc1by, property: "qc1By", value: qc1by },
        { condition: qc2by, property: "qc2By", value: qc2by },
        {
          condition: language.length,
          property: "language",
          value: language.join(","),
        },
        {
          condition: country.length,
          property: "countryIds",
          value: country.join(","),
        },
        {
          condition: isImage,
          property: "hasImage",
          value: isImage ? "Y" : "N",
        },
        {
          condition: isVideo,
          property: "hasVideo",
          value: isVideo ? "Y" : "N",
        },
        { condition: qc3, property: "isQc3", value: getValueByTitle(qc3) },
        {
          condition: searchSocialFeed,
          property: "searchId",
          value: Number(searchSocialFeed),
        },
        {
          condition: classification,
          property: "classification",
          value: classification,
        },
      ];

      conditions.forEach(({ condition, property, value }) => {
        if (condition) params[property] = value;
      });

      const response = await axiosInstance.get(`qc2Online`, { params });

      if (response.data?.responseData?.statusCode === 1) {
        const localeV = response.data.responseData.data || [];

        if (localeV.length > 0) {
          const updatedData = localeV.map((article, index) => ({
            id: index,
            company: article.company.name || "",
            headline: article.socialFeedData.feedData?.headlineSnippet || "",
            publication: article.socialFeedData.publicationInfo?.name || "",
            link: article.socialFeedData.feedInfo?.link || "",
            authorName: article.socialFeedData?.author?.name || "",
            remarks: article.tagInfo?.remarks || "",
            prominence: article.tagInfo?.prominence || "",
            tone: article.tagInfo?.reportingTone || "",
            subject: article.tagInfo?.mailerReportingSubject || "",
            keyword: article.tagInfo?.keyword || "",
            detailSummary: article.tagInfo?.detailSummary || "",
            subcategory: article.tagInfo?.subcategory || "",
            headSummary: article.socialFeedData.feedData?.summary || "",
            qc1: article.socialFeedData?.qc?.qc1Status ? "Yes" : "No",
            qc2: article?.qc?.qc2Status ? "Yes" : "No",
            socialFeedId: article.socialFeedId || "",
            companyId: article.company.id || "",
            feedDate: article.feedDate || "",
            uploadDate: article.socialFeedData.feedData?.feedDateTime || "",
            continent: article.socialFeedData?.extraSource?.continent,
            country: article.socialFeedData?.extraSource?.country,
            state: article.socialFeedData?.extraSource?.state,
            language: article.socialFeedData?.feedData?.language,
            hasImage:
              (article.socialFeedData.image?.hasImage ? "Yes" : "No") || "",
            hasVideo:
              (article.socialFeedData.video?.hasVideo ? "Yes" : "No") || "",
            qc1By: article.socialFeedData?.qc?.qc1?.name || "",
            qc1On: article.socialFeedData?.qc?.qc1?.on || "",
            qc2By:
              article?.qc?.qc2?.name &&
              JSON.stringify(article.qc.qc2.name) !== "{}"
                ? article.qc.qc2.name
                : "",

            qc2On:
              article?.qc?.qc2?.on && JSON.stringify(article.qc.qc2.on) !== "{}"
                ? article.qc.qc2.on
                : "",
            partialQcBy: article.socialFeedData?.qcp?.name,
            partialQcOn: article.socialFeedData?.qcp?.on,
            qc3Status: article?.qc?.qc3Status,
            qc2Status: article?.qc?.qc2Status,
            classification:
              article.socialFeedData.feedInfo?.classification || "",
          }));
          setTableData(updatedData);
        } else {
          toast("No data found.");
          setTableData([]);
        }
      } else {
        toast.error(response.data.apiStatus.message);
      }
    } catch (error) {
      toast.error(error.message);
      setTableData([]);
    } finally {
      setTableDataLoading(false);
    }
  };

  const handleClear = () => {
    setCompanies([]);
    setClientId("");
    setFromDate(formattedDate);
    setDateNow(formattedNextDay);
    setLanguage([]);
    setCountry([]);
    setIsImage(0);
    setIsVideo(0);
    setDateType("article");
    setQc1done(2);
    setQc2done("0");
    setQc1by("");
    setQc2by("");
    setTableData([]);
    setQc3("");
    setSearchSocialFeed("");
    setClassification("");

    // Resetting the global filter
    if (unsavedChanges) {
      unsavedChanges(false);
    }
  };

  return (
    <Box px={1} position={"relative"}>
      <GlobalFilter top={15}>
        <CompanyCaution />
        <Box
          component={"form"}
          onSubmit={handleSearch}
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography component={"div"} width={300}>
            <CustomSingleSelect
              dropdownToggleWidth={300}
              dropdownWidth={300}
              keyId="clientId"
              keyName="clientName"
              options={priorityClients}
              title="Client"
              selectedItem={clientId}
              setSelectedItem={setClientId}
              height={35}
              isRequired
            />
          </Typography>

          <div style={{ width: 250 }}>
            <CompanyList
              selectedCompanies={companies}
              setSelectedCompanies={setCompanies}
              selectedClient={clientId}
            />
          </div>
          {/* Datetype */}
          <Box>
            <Datetype
              dateType={dateType}
              classes={classes}
              dateTypes={dateTypes}
              setDateType={setDateType}
            />
          </Box>

          <BaseDatePicker
            label={"Start Date"}
            size="small"
            value={fromDate}
            onChange={(value) => setFromDate(value)}
            showTime
            required
          />
          <BaseDatePicker
            label={"End Date"}
            size="small"
            value={dateNow}
            onChange={(value) => setDateNow(value)}
            showTime
            required
          />

          {/* qc1 done */}
          <Box width={100}>
            <Qc1All
              qc1done={qc1done}
              setQc1done={setQc1done}
              classes={classes}
              qc1Array={qc1ArrayWithPartially}
            />
          </Box>
          {/* qc2 done */}
          <Box width={100}>
            <Qc2All
              qc2done={qc2done}
              setQc2done={setQc2done}
              classes={classes}
              qc2Array={qc2Array}
            />
          </Box>

          <YesOrNo
            classes={classes}
            mapValue={["With Auto", "Without Auto", "All", "Only Auto"]}
            placeholder="QC3"
            value={qc3}
            setValue={setQc3}
            width={100}
          />
          <YesOrNo
            placeholder="Classification"
            mapValue={classifications}
            width={200}
            value={classification}
            setValue={setClassification}
          />
          <Typography component={"div"} width={200}>
            <CustomSingleSelect
              dropdownToggleWidth={200}
              dropdownWidth={200}
              keyId="userName"
              keyName="userName"
              options={users || []}
              title="QC1 By"
              selectedItem={qc1by}
              setSelectedItem={setQc1by}
              height={35}
            />
          </Typography>
          <Typography component={"div"} width={200}>
            <CustomSingleSelect
              dropdownToggleWidth={200}
              dropdownWidth={200}
              keyId="userName"
              keyName="userName"
              options={users || []}
              title="QC2 By"
              selectedItem={qc2by}
              setSelectedItem={setQc2by}
              height={35}
            />
          </Typography>

          <CheckboxComp value={isImage} setValue={setIsImage} label={"Image"} />

          <CheckboxComp value={isVideo} setValue={setIsVideo} label={"Video"} />

          {/* languages */}
          <Box>
            <Languages
              language={language}
              setLanguage={setLanguage}
              classes={classes}
              // isOnlineScreen
            />
          </Box>
          {/* countries */}
          <Box sx={{ minWidth: 220 }}>
            <CustomMultiSelect
              dropdownToggleWidth={200}
              dropdownWidth={300}
              keyId="countryId"
              keyName="countryName"
              options={countryOptions}
              title="Country"
              height={35}
              selectedItems={country}
              setSelectedItems={setCountry}
            />
          </Box>

          <CustomTextField
            width={170}
            placeholder={"SocialFeedID"}
            type={"number"}
            value={searchSocialFeed}
            setValue={setSearchSocialFeed}
            isMediumSize
          />
          <Button
            startIcon={<Clear />}
            size="small"
            variant="outlined"
            onClick={handleClear}
          >
            Clear
          </Button>
          <Button
            size="small"
            variant={tableDataLoading ? "outlined" : "contained"}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            type="submit"
            disabled={tableDataLoading}
            startIcon={
              tableDataLoading ? <CircularProgress size={"1em"} /> : <Search />
            }
          >
            Search
          </Button>
        </Box>
      </GlobalFilter>
      <ResearchTable
        tableDataLoading={tableDataLoading}
        tableData={tableData}
        setTableData={setTableData}
        selectedClient={clientId}
        handleSearch={handleSearch}
      />
    </Box>
  );
};

export default ResearchScreen;
