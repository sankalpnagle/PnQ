/* eslint-disable react-hooks/exhaustive-deps */
// CustomAccordionDetails.jsx

import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import Datetype from "../../../../components/research-dropdowns/Datetype";
import Qc1All from "../../../../components/research-dropdowns/Qc1All";
import Languages from "../../../../components/research-dropdowns/Languages";
import useCountryMaster from "../../../../hooks/useCountryMaster";
import useClientCountries from "../../../../hooks/useClientCountries";
import CustomTextField from "../../../../@core/CutsomTextField";
import { formattedDate, formattedNextDay } from "../../../../constants/dates";
import {
  classifications,
  dateTypes,
  qc1ArrayWithPartially,
  mediaTypes,
} from "../../../../constants/dataArray";
import CustomSingleSelect from "../../../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import useSettings from "../../../../hooks/useSettings";
import { useEffect, useMemo } from "react";
import CheckboxComp from "../../../../@core/checkbox/Checkbox";
import YesOrNo from "../../../../@core/YesOrNo";
import useStore from "../../../../store/store";
import { Clear, Search } from "@mui/icons-material";
import useDropdowns from "../../../../hooks/useDropdowns";
import { useApiQuery } from "../../../../hooks/useApiQuery";
import { getClientTags } from "../../../../api/qc1/tagging/tagging";
import BaseDatePicker from "../../../../@core/MUI-Core/BaseDatePicker";

const useStyle = makeStyles(() => ({
  dropDowns: {
    // height: 25,
    fontSize: "0.8em",
    // marginTop: "1em",
  },

  clientForm: {
    width: 300,
  },
  menuPaper: {
    maxHeight: 200,
    width: 200,
    background: "var(--background)",
  },
}));

const CustomAccordionDetails = ({
  clientState,
  dateState,
  qcState,
  languageState,
  mediaState,
  tableState,
  textClassificationState,
  tagState,
}) => {
  const {
    selectedClient,
    setSelectedClient,
    selectedCompanies,
    setSelectedCompanies,
  } = clientState;
  const {
    selectedDateType,
    setSelectedDateType,
    fromDate,
    setFromDate,
    dateNow,
    setDateNow,
  } = dateState;
  const {
    isQc1Done,
    setIsQc1Done,
    qc1By = [],
    setQc1By,
    qc3Status,
    setQc3Status,
  } = qcState;
  const {
    selectedLanguages,
    setSelectedLanguages,
    selectedCountries,
    setSelectedCountries,
    publications,
    setPublications,
  } = languageState;
  const {
    isImage,
    setIsImage,
    isVideo,
    setIsVideo,
    headOrSummary,
    setHeadOrSummary,
    bodySearch,
    setBodySearch,
    link,
    setLink,
    socialFeedId,
    setSocialFeedId,
    selectedMediaType,
    setSelectedMediaType,
  } = mediaState;
  const { tableDataLoading, fetchTableData, setTableData, setSelectionModal } =
    tableState;
  const {
    includeText,
    setIncludeText,
    classification,
    setClassification,
    withChildren,
    setWithChildren,
  } = textClassificationState;

  const { selectedTags, setSelectedTags } = tagState || {
    selectedTags: [],
    setSelectedTags: () => {},
  };

  const { priorityClients } = useSettings();
  const classes = useStyle();

  const { companyData: companiesArray, fetchCompanyData } = useStore();

  const { countries: countryOptions } = useCountryMaster();
  const { clientCountryIds } = useClientCountries(selectedClient);

  const { onlinePublicationArray, usersArray } = useDropdowns();

  // fetch in selection of client & auto-select client's countries
  useEffect(() => {
    fetchCompanyData(selectedClient);
  }, [selectedClient, fetchCompanyData]);

  // Auto-select countries when clientWiseCountries API responds
  useEffect(() => {
    if (clientCountryIds.length) {
      setSelectedCountries(clientCountryIds);
    } else if (selectedClient) {
      setSelectedCountries([]);
    }
  }, [clientCountryIds]);

  // Fetch tags for the selected client
  const { data: tagsData, isLoading: tagsLoading } = useApiQuery({
    key: ["clientTags", selectedClient],
    apiFn: getClientTags,
    params: selectedClient,
    enabled: !!selectedClient,
  });

  // Transform tags data to array of objects for CustomMultiSelect
  const tagOptions = useMemo(() => {
    if (!tagsData) return [];

    let tags = [];
    if (Array.isArray(tagsData) && tagsData.length > 0) {
      if (typeof tagsData[0] === "string") {
        tags = tagsData;
      } else if (typeof tagsData[0] === "object" && tagsData[0] !== null) {
        tags = tagsData.map(
          (tag) => tag.tag || tag.name || tag.tagName || String(tag),
        );
      }
    } else if (typeof tagsData === "string") {
      tags = [tagsData];
    }

    return tags.map((tag) => ({ id: tag, name: tag }));
  }, [tagsData]);

  const handleClear = () => {
    setSelectedClient("");
    setSelectedCompanies([]);
    setSelectedDateType("article");
    setFromDate(formattedDate);
    setDateNow(formattedNextDay);
    setIsQc1Done(0);
    setQc1By([]);
    setSelectedLanguages([]);
    setSelectedCountries([]);
    setIsImage(0);
    setIsVideo(0);
    setHeadOrSummary("");
    setBodySearch(false);
    setBodySearch(false);
    setLink("");
    setSocialFeedId("");
    setTableData([]);
    setSelectionModal([]);
    setWithChildren("N");
    setSelectedTags([]);
    setSelectedMediaType([]);
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: 2,
        alignItems: "start",
      }}
    >
      <Box sx={{ minWidth: 220 }}>
        <CustomSingleSelect
          dropdownToggleWidth="100%"
          dropdownWidth={350}
          keyId="clientId"
          keyName="clientName"
          options={priorityClients || []}
          title="Client"
          selectedItem={selectedClient}
          setSelectedItem={setSelectedClient}
          height={35}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={350}
          keyId="companyId"
          keyName="companyName"
          options={companiesArray}
          title="Company"
          height={35}
          selectedItems={selectedCompanies}
          setSelectedItems={setSelectedCompanies}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <Datetype
          classes={classes}
          dateTypes={dateTypes}
          dateType={selectedDateType}
          setDateType={setSelectedDateType}
        />
      </Box>
      <BaseDatePicker
        size="small"
        label={"Start Date"}
        onChange={(value) => setFromDate(value)}
        showTime
        value={fromDate}
        required
      />
      <BaseDatePicker
        size="small"
        label={"End Date"}
        onChange={(value) => setDateNow(value)}
        showTime
        value={dateNow}
        required
      />

      <Box sx={{ minWidth: 220 }}>
        <Qc1All
          qc1done={isQc1Done}
          setQc1done={setIsQc1Done}
          classes={classes}
          qc1Array={qc1ArrayWithPartially}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={250}
          keyId="userName"
          keyName="userName"
          options={usersArray || []}
          title="qc1By"
          height={35}
          selectedItems={qc1By}
          setSelectedItems={setQc1By}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={300}
          keyId="publicationName"
          keyName="publicationName"
          options={onlinePublicationArray || []}
          title="Publication"
          height={35}
          selectedItems={publications}
          setSelectedItems={setPublications}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={250}
          keyId="mediaTypeCode"
          keyName="mediaType"
          options={mediaTypes || []}
          title="Media Type"
          height={35}
          selectedItems={selectedMediaType}
          setSelectedItems={setSelectedMediaType}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <Languages
          language={selectedLanguages}
          setLanguage={setSelectedLanguages}
          classes={classes}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={300}
          keyId="countryId"
          keyName="countryName"
          options={countryOptions}
          title="Country"
          height={35}
          selectedItems={selectedCountries}
          setSelectedItems={setSelectedCountries}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <YesOrNo
          placeholder="Classification"
          mapValue={classifications}
          width="100%"
          value={classification}
          setValue={setClassification}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <YesOrNo
          placeholder="Show Children"
          mapValue={[
            { id: "N", value: "No" },
            { id: "Y", value: "Yes" },
          ]}
          isYN
          keyId="id"
          keyName="value"
          width="100%"
          value={withChildren}
          setValue={setWithChildren}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <YesOrNo
          classes={classes}
          mapValue={[
            { id: false, name: "No" },
            { id: true, name: "Yes" },
          ]}
          placeholder="QC3 Done"
          value={qc3Status}
          setValue={setQc3Status}
          width="100%"
          isYN
          keyId={"id"}
          keyName={"name"}
        />
      </Box>
      <Box sx={{ minWidth: 220, display: "flex", alignItems: "center" }}>
        <CheckboxComp value={isImage} setValue={setIsImage} label={"Image"} />
      </Box>
      <Box sx={{ minWidth: 220, display: "flex", alignItems: "center" }}>
        <CheckboxComp value={isVideo} setValue={setIsVideo} label={"Video"} />
      </Box>
      <Box sx={{ minWidth: 220, display: "flex", alignItems: "center" }}>
        <CheckboxComp
          value={includeText}
          setValue={setIncludeText}
          label={"Include Text"}
        />
      </Box>
      <Box sx={{ minWidth: 220, gridColumn: "span 2" }}>
        <TextField
          size="small"
          label="Summary/Headline"
          placeholder="Search summary or headline..."
          type="text"
          value={headOrSummary}
          onChange={(e) => setHeadOrSummary(e.target.value)}
          fullWidth
          InputLabelProps={{ shrink: true }}
          InputProps={{
            endAdornment: (
              <Select
                variant="standard"
                disableUnderline
                value={bodySearch ? "true" : "false"}
                onChange={(e) => setBodySearch(e.target.value === "true")}
                sx={{
                  fontSize: "0.8em",
                  minWidth: 120,
                  ml: 1,
                  pl: 1,
                  borderLeft: "1px solid",
                  borderColor: "divider",
                  "& .MuiSelect-select": {
                    py: 0,
                    pr: "20px !important",
                  },
                }}
              >
                <MenuItem value="false" sx={{ fontSize: "0.85em" }}>
                  Without Body
                </MenuItem>
                <MenuItem value="true" sx={{ fontSize: "0.85em" }}>
                  With Body
                </MenuItem>
              </Select>
            ),
          }}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomTextField
          width="100%"
          placeholder="Link"
          type="text"
          value={link}
          setValue={setLink}
          isMediumSize
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomTextField
          width="100%"
          placeholder={"socialFeedId"}
          type={"number"}
          value={socialFeedId}
          setValue={setSocialFeedId}
          isMediumSize
        />
      </Box>

      {selectedClient && (
        <Box sx={{ minWidth: 220 }}>
          <CustomMultiSelect
            dropdownToggleWidth="100%"
            dropdownWidth={300}
            keyId="id"
            keyName="name"
            options={tagOptions}
            title="Tags"
            height={35}
            selectedItems={selectedTags || []}
            setSelectedItems={setSelectedTags}
            disabled={tagsLoading || !selectedClient}
          />
        </Box>
      )}

      <Box
        sx={{ minWidth: 220, display: "flex", gap: 1, gridColumn: "span 2" }}
      >
        <Button
          size="small"
          variant="outlined"
          onClick={handleClear}
          startIcon={<Clear />}
          sx={{ height: 35 }}
        >
          Clear
        </Button>
        <Button
          size="small"
          variant={tableDataLoading ? "outlined" : "contained"}
          sx={{ display: "flex", alignItems: "center", gap: 1, height: 35 }}
          onClick={fetchTableData}
          disabled={tableDataLoading}
          startIcon={
            tableDataLoading ? <CircularProgress size={"1em"} /> : <Search />
          }
        >
          Search
        </Button>
      </Box>
    </Box>
  );
};

CustomAccordionDetails.propTypes = {
  clientState: PropTypes.shape({
    selectedClient: PropTypes.any.isRequired,
    setSelectedClient: PropTypes.func.isRequired,
    selectedCompanies: PropTypes.array.isRequired,
    setSelectedCompanies: PropTypes.func.isRequired,
  }).isRequired,

  dateState: PropTypes.shape({
    selectedDateType: PropTypes.any.isRequired,
    setSelectedDateType: PropTypes.func.isRequired,
    fromDate: PropTypes.any.isRequired,
    setFromDate: PropTypes.func.isRequired,
    dateNow: PropTypes.any.isRequired,
    setDateNow: PropTypes.func.isRequired,
  }).isRequired,

  qcState: PropTypes.shape({
    isQc1Done: PropTypes.string.isRequired,
    setIsQc1Done: PropTypes.func.isRequired,
    qc1By: PropTypes.array.isRequired,
    setQc1By: PropTypes.func.isRequired,
    qc3Status: PropTypes.bool.isRequired,
    setQc3Status: PropTypes.func.isRequired,
  }).isRequired,

  languageState: PropTypes.shape({
    selectedLanguages: PropTypes.array.isRequired,
    setSelectedLanguages: PropTypes.func.isRequired,
    selectedCountries: PropTypes.array.isRequired,
    setSelectedCountries: PropTypes.func.isRequired,
    publications: PropTypes.array.isRequired,
    setPublications: PropTypes.func.isRequired,
  }).isRequired,

  mediaState: PropTypes.shape({
    isImage: PropTypes.number.isRequired,
    setIsImage: PropTypes.func.isRequired,
    isVideo: PropTypes.number.isRequired,
    setIsVideo: PropTypes.func.isRequired,
    headOrSummary: PropTypes.string.isRequired,
    setHeadOrSummary: PropTypes.func.isRequired,
    bodySearch: PropTypes.bool.isRequired,
    setBodySearch: PropTypes.func.isRequired,
    link: PropTypes.string.isRequired,
    setLink: PropTypes.func.isRequired,
    socialFeedId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
      .isRequired,
    setSocialFeedId: PropTypes.func.isRequired,
    selectedMediaType: PropTypes.array.isRequired,
    setSelectedMediaType: PropTypes.func.isRequired,
  }).isRequired,

  tableState: PropTypes.shape({
    tableDataLoading: PropTypes.bool.isRequired,
    fetchTableData: PropTypes.func.isRequired,
    setTableData: PropTypes.func.isRequired,
    setSelectionModal: PropTypes.func.isRequired,
  }).isRequired,

  textClassificationState: PropTypes.shape({
    includeText: PropTypes.bool,
    setIncludeText: PropTypes.func,
    classification: PropTypes.string,
    setClassification: PropTypes.func,
    withChildren: PropTypes.string,
    setWithChildren: PropTypes.func,
  }),

  tagState: PropTypes.shape({
    selectedTags: PropTypes.array,
    setSelectedTags: PropTypes.func,
  }),
};

export default CustomAccordionDetails;
