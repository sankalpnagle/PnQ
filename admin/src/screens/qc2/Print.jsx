/* eslint-disable react-hooks/exhaustive-deps */
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import React, { useContext, useEffect, useState } from "react";
import { ResearchContext } from "../../context/ContextProvider";

// ** constants
import { formattedDate, formattedNextDay } from "../../constants/dates";
import {
  dateTypes,
  pubTypes,
  qc1ArrayWithPartially,
  qc2Array,
  categories,
} from "../../constants/dataArray";
import { mapBinaryToYesNoAll } from "../../utils/mapBinaryToYesNoAll";
import { getValueByTitle } from "../../utils/getQc3ValueUsingTitle";
// **component imports
import Qc1All from "../../components/research-dropdowns/Qc1All";
import Qc2All from "../../components/research-dropdowns/Qc2All";
import Languages from "../../components/research-dropdowns/Languages";
import CustomTextField from "../../@core/CutsomTextField";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import YesOrNo from "../../@core/YesOrNo";
import axiosInstance from "../../../axiosConfig";
import GlobalFilter from "../../@core/global-filter/GlobalFilter";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";

// * hooks
import useStyles from "../../hooks/useMuiGeneric";

// ** third party imports
import toast from "react-hot-toast";
import useSettings from "../../hooks/useSettings";
import useStore from "../../store/store";
import { Clear, Search } from "@mui/icons-material";
import useDropdowns from "../../hooks/useDropdowns";
import CompanyCaution from "../../@core/CompanyCaution";
import { formatMediaDate } from "../../utils/formatMediaDate";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";

// * lazy
const Qc2Table = React.lazy(
  () => import("../../screen-components/qc2/print/Qc2Table"),
);

const DDComp = () => {
  const classes = useStyles();
  // default global setting
  const { priorityClients, dates, selectedClient } = useSettings();
  const { setFetchAfterSave } = useContext(ResearchContext);
  // main table data
  const [printTableData, setPrintTableData] = useState([]);

  const [client, setClient] = useState("");
  const [withCategory, setWithCategory] = useState("");
  const [companies, setCompanies] = useState([]);
  const [dateType, setDateType] = useState("article");
  const [fromDate, setFromDate] = useState(formattedDate);
  const [dateNow, setDateNow] = useState(formattedNextDay);
  const [publicationGroup, setPublicationGroup] = useState("");
  const [publication, setPublication] = useState("");
  const [pubType, setPubType] = useState("");
  const [category, setCategory] = useState("");
  const [pageNo, setPageNo] = useState("");
  const [searchArticleID, setSearchArticleID] = useState("");
  const [qc3, setQc3] = useState("");
  const [selectedFullClient, setSelectedFullClient] = useState({
    clientId: "",
    clientName: "",
  });
  const [qc1Done, setQc1Done] = useState("");
  const [qc2Done, setQc2Done] = useState("");
  const [qc1By, setQc1By] = useState("");
  const [qc2By, setQc2By] = useState("");
  const [cities, setCities] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [subject, setSubject] = useState("");
  const [reportingTone, setReportingTone] = useState("");
  const [prominence, setProminence] = useState("");

  // store
  const { companyData: companiesArray, fetchCompanyData } = useStore();
  // user settings

  useEffect(() => {
    fetchCompanyData(client);
  }, [fetchCompanyData, client]);

  // data hooks for the dropdowns
  const {
    categoriesArray,
    prominenceArray,
    pubGroupArray,
    publicationArray,
    subjectArray,
    tonesArray,
    cityArray,
    clientsArray,
    usersArray,
  } = useDropdowns(publicationGroup);

  // setting up full client
  useEffect(() => {
    const selectedClient = clientsArray.find((i) => i.clientId === client);
    setSelectedFullClient(selectedClient);
  }, [client, clientsArray]);

  // * setting up global client
  useEffect(() => {
    if (selectedClient) {
      setSelectedFullClient(selectedClient);
      setClient(selectedClient?.clientId);
    }
    if (dates?.startDate && dates?.endDate) {
      setFromDate(dates?.startDate);
      setDateNow(dates?.endDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // main TableData
  const [isTableDataLoading, setIsTableDataLoading] = useState(false);
  const [retrieveAfterSave, setRetrieveAfterSave] = useState(false);

  // * data states clear before refresh
  const [updatedData, setUpdatedData] = useState([]);
  const [differData, setDifferData] = useState([]);
  const [searchedData, setSearchedData] = useState([]);
  const [highlightRows, setHighlightRows] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  // safe string
  const safeString = (value) => {
    if (value === null || value === undefined) return "";
    if (typeof value === "object") return "";
    return value;
  };

  // main table data search function
  const handleSearchPrintData = async (event) => {
    event?.preventDefault();
    if (!client) {
      toast.error(`Please select a Client`);
      return;
    }

    setPrintTableData([]);
    setUpdatedData([]);
    setDifferData([]);
    setSearchedData([]);
    setHighlightRows([]);
    setSelectedItems([]);

    try {
      setIsTableDataLoading(true);
      const params = {
        clientId: client,
        fromDate: formatMediaDate(fromDate, "print"),
        toDate: formatMediaDate(dateNow, "print"),
        dateType: dateType,
      };

      const optionalParams = {
        withCategory: withCategory ? "Y" : "N",
        companyIds: companies.length > 0 ? companies.join(",") : undefined,
        language: languages.length > 0 ? languages.join(",") : undefined,
        pubgroupId: publicationGroup,
        publicationId: publication,
        pubType: pubType?.toLowerCase(),
        category,
        reportingSubject: subject,
        reportingTone,
        manualProminence: prominence,
        isQc1: mapBinaryToYesNoAll(qc1Done),
        isQc2:
          qc2Done === "0"
            ? "N"
            : qc2Done === 1
              ? "Y"
              : qc2Done === 2
                ? "ALL"
                : undefined,
        isQc3: getValueByTitle(qc3),
        qc1By,
        qc2By,
        city: cities.length > 0 ? cities.join(",") : undefined,
        pageNumber: pageNo && Number(pageNo),
        searchId: Number(searchArticleID) || undefined,
      };

      Object.entries(optionalParams).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          params[key] = value;
        }
      });

      const response = await axiosInstance.get(`/qc2Print`, { params });

      if (response.data.responseData.statusCode === 1) {
        const articles = response.data.responseData.data || [];

        const mapArticleToRow = (article, index) => {
          const { articleData } = article;
          return {
            id: index,
            company: article.company?.name,
            headline: articleData.articleData?.headlines,
            publication: articleData.publicationInfo?.name,
            link: article?.articleLink,
            author: articleData.articleInfo?.journalist,
            keyword: article.tagInfo?.keyword || "",
            headerSpace: articleData.articleData?.space,
            manualProminence: article.tagInfo?.manualProminence,
            space: article.tagInfo?.totalSpace,
            reportingTone: article.tagInfo?.reportingTone,
            reportingSubject: article.tagInfo?.reportingSubject,
            remarks: article.tagInfo?.remarks,
            detailSummary: article.tagInfo?.detailSummary,
            category: article.tagInfo?.category,
            subCategory: article.tagInfo?.subCategory,
            headSummary: articleData.articleData?.summary,
            articleId: article.articleId,
            companyId: article.company.id,
            articleDate: articleData.articleInfo?.articleDate,
            uploadDate: articleData.uploadInfo?.uploadDate,
            box: articleData.articleData?.box,
            boxValue: articleData.articleData?.boxValue,
            photo: articleData.articleData?.photo,
            photoValue: articleData.articleData?.photoValue,
            pageNumber: articleData.articleData?.pageNumber,
            pageValue: articleData.articleData?.pageNumber,
            qc1Done: articleData.qc.qc1Status ? "Yes" : "No",
            qc2Done: articleData.qc.qc2Status ? "Yes" : "No",
            qc1By: articleData.qc.qc1?.name,
            qc1On: safeString(articleData.qc.qc1?.on),
            qc2By: article?.qc?.qc2?.name || "",
            qc2On: safeString(article?.qc?.qc2?.on),
            partialQcBy: article.articleData?.qcp?.name,
            partialQcOn: safeString(article.articleData?.qcp?.on),
            qc3Status: article?.qc?.qc3Status,
            qc2Status: article?.qc?.qc2Status,
          };
        };

        const mappedArray = articles.map(mapArticleToRow);
        setPrintTableData(mappedArray || []);
      } else {
        toast("No data found.");
      }

      setFetchAfterSave(false);
    } catch (error) {
      toast.error("Error while fetching records.");
    } finally {
      setIsTableDataLoading(false);
    }
  };

  const handleClear = () => {
    setClient("");
    setWithCategory("");
    setCompanies([]);
    setDateType("article");
    setFromDate(formattedDate);
    setDateNow(formattedNextDay);
    setPublicationGroup("");
    setPublication("");
    setPubType("");
    setCategory("");
    setPageNo("");
    setSearchArticleID("");
    setQc3("");
    setSelectedFullClient({ clientId: "", clientName: "" });
    setQc1Done("");
    setQc2Done("");
    setQc1By("");
    setQc2By("");
    setCities([]);
    setLanguages([]);
    setSubject("");
    setReportingTone("");
    setProminence("");

    // clear table data
    setPrintTableData([]);
  };

  return (
    <Box sx={{ px: 1 }}>
      <GlobalFilter>
        <CompanyCaution />
        <Box
          sx={{
            width: "95vw",
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Typography component={"div"} width={300}>
            <CustomSingleSelect
              dropdownToggleWidth={300}
              dropdownWidth={300}
              keyId="clientId"
              keyName="clientName"
              options={priorityClients}
              setSelectedItem={setClient}
              selectedItem={client}
              title="Client"
              height={35}
              isRequired
            />
          </Typography>
          <Typography component={"div"} width={200}>
            <YesOrNo
              mapValue={categories}
              placeholder="With Category"
              value={withCategory}
              setValue={setWithCategory}
              isYN
              keyId="value"
              keyName="title"
            />
          </Typography>
          <Typography component={"div"} width={250}>
            <CustomMultiSelect
              dropdownToggleWidth={250}
              dropdownWidth={300}
              keyId="companyId"
              keyName="companyName"
              options={companiesArray || []}
              selectedItems={companies}
              setSelectedItems={setCompanies}
              title="companies"
              height={35}
            />
          </Typography>
          <Typography component={"div"} width={200}>
            <YesOrNo
              mapValue={dateTypes}
              placeholder="Date Type"
              value={dateType}
              setValue={setDateType}
              isYN
              keyId="value"
              keyName="title"
            />
          </Typography>
          <BaseDatePicker
            label={"Start Date"}
            showTime={false}
            size="small"
            onChange={(value) => setFromDate(value)}
            value={fromDate}
            sx={{ width: 200 }}
            required
          />
          <BaseDatePicker
            label={"End Date"}
            showTime={false}
            size="small"
            onChange={(value) => setDateNow(value)}
            value={dateNow}
            sx={{ width: 200 }}
            required
          />

          <Typography component={"div"} width={250}>
            <CustomSingleSelect
              dropdownToggleWidth={250}
              dropdownWidth={300}
              keyId="pubGroupId"
              keyName="pubGroupName"
              options={pubGroupArray || []}
              setSelectedItem={setPublicationGroup}
              selectedItem={publicationGroup}
              title="Publication Group"
              height={35}
            />
          </Typography>
          <Typography component={"div"} width={250}>
            <CustomSingleSelect
              dropdownToggleWidth={250}
              dropdownWidth={300}
              keyId="publicationId"
              keyName="publicationName"
              options={publicationArray || []}
              setSelectedItem={setPublication}
              selectedItem={publication}
              title="Publication"
              height={35}
            />
          </Typography>
          <Typography component={"div"} width={200}>
            <YesOrNo
              mapValue={pubTypes}
              placeholder="Pub Type"
              value={pubType}
              setValue={setPubType}
              isYN
              keyId="value"
              keyName="title"
            />
          </Typography>
          <YesOrNo
            mapValue={categoriesArray}
            placeholder="category"
            value={category}
            setValue={setCategory}
            isYN
            keyId="name"
            keyName="name"
            width={150}
          />
          <YesOrNo
            mapValue={subjectArray}
            placeholder="Subject"
            value={subject}
            setValue={setSubject}
            isYN
            keyId="name"
            keyName="name"
            width={150}
          />
          <YesOrNo
            mapValue={tonesArray}
            placeholder="Tone"
            value={reportingTone}
            setValue={setReportingTone}
            isYN
            keyId="value"
            keyName="tonality"
            width={150}
          />
          <YesOrNo
            mapValue={prominenceArray}
            placeholder="Prominence"
            value={prominence}
            setValue={setProminence}
            isYN
            keyId="value"
            keyName="prominence"
            width={150}
          />
          <Box width={100}>
            <Qc1All
              qc1done={qc1Done}
              setQc1done={setQc1Done}
              classes={classes}
              qc1Array={qc1ArrayWithPartially}
            />
          </Box>
          <Box width={100}>
            <Qc2All
              qc2done={qc2Done}
              setQc2done={setQc2Done}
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

          <Typography component={"div"} width={200}>
            <CustomSingleSelect
              dropdownToggleWidth={200}
              dropdownWidth={200}
              keyId="userName"
              keyName="userName"
              options={usersArray}
              setSelectedItem={setQc1By}
              selectedItem={qc1By}
              title="QC1 By"
              height={35}
            />
          </Typography>

          <Typography component={"div"} width={200}>
            <CustomSingleSelect
              dropdownToggleWidth={200}
              dropdownWidth={200}
              keyId="userName"
              keyName="userName"
              options={usersArray}
              setSelectedItem={setQc2By}
              selectedItem={qc2By}
              title="QC2 By"
              height={35}
            />
          </Typography>
          <Typography component={"div"} width={250}>
            <CustomMultiSelect
              dropdownToggleWidth={250}
              dropdownWidth={300}
              keyId="cityId"
              keyName="cityName"
              options={cityArray}
              selectedItems={cities}
              setSelectedItems={setCities}
              title="City"
              height={35}
            />
          </Typography>
          <Box width={100}>
            <Languages
              language={languages}
              setLanguage={setLanguages}
              classes={classes}
            />
          </Box>
          <CustomTextField
            width={170}
            placeholder={"Page"}
            type={"number"}
            value={pageNo}
            setValue={setPageNo}
            isMediumSize
          />

          <CustomTextField
            width={170}
            placeholder={"Article Id"}
            type={"number"}
            value={searchArticleID}
            setValue={setSearchArticleID}
            isMediumSize
          />
          <Button
            size="small"
            variant="outlined"
            startIcon={<Clear />}
            onClick={handleClear}
          >
            Clear
          </Button>
          <Button
            size="small"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            variant={isTableDataLoading ? "outlined" : "contained"}
            disabled={isTableDataLoading}
            // type="submit"
            onClick={handleSearchPrintData}
            startIcon={
              isTableDataLoading ? (
                <CircularProgress size={"1em"} />
              ) : (
                <Search />
              )
            }
          >
            Search
          </Button>
        </Box>
      </GlobalFilter>

      <Qc2Table
        isTableDataLoading={isTableDataLoading}
        qc2PrintTableData={printTableData}
        setQc2PrintTableData={setPrintTableData}
        setRetrieveAfterSave={setRetrieveAfterSave}
        updatedData={updatedData}
        setUpdatedData={setUpdatedData}
        highlightRows={highlightRows}
        setHighlightRows={setHighlightRows}
        searchedData={searchedData}
        setSearchedData={setSearchedData}
        differData={differData}
        setDifferData={setDifferData}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        selectedClient={selectedFullClient}
        handleSearchPrintData={handleSearchPrintData}
      />
    </Box>
  );
};

export default DDComp;
