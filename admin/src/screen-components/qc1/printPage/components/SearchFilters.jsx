/* eslint-disable react-hooks/exhaustive-deps */

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

// * components
import Qc1All from "../../../../components/research-dropdowns/Qc1All";
import Languages from "../../../../components/research-dropdowns/Languages";
import YesOrNo from "../../../../@core/YesOrNo";
import CustomTextField from "../../../../@core/CutsomTextField";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import { formattedDate, formattedNextDay } from "../../../../constants/dates";
import {
  pubTypes,
  qc1ArrayWithPartially,
  categories,
  pubCategory,
} from "../../../../constants/dataArray";
import CustomSingleSelect from "../../../../@core/CustomSingleSelect2";
import useSettings from "../../../../hooks/useSettings";
import { useEffect, useMemo, useState } from "react";
import useStore from "../../../../store/store";
import { Clear, Search } from "@mui/icons-material";
import BaseDatePicker from "../../../../@core/MUI-Core/BaseDatePicker";
import Publication from "../../../qc2/print/dropdowns/Publication";
import { useApiQuery } from "../../../../hooks/useApiQuery";
import { getClientTags } from "../../../../api/qc1/tagging/tagging";
// import BaseDateRangePicker from "../../../../@core/MUI-Core/BaseDateRangePicker";

const SearchFilters = ({
  classes,

  // Grouped client and company-related props
  clientState: {
    selectedClient,
    setSelectedClient,
    selectedCompanies,
    setSelectedCompanies,
    isNoCompany,
    setIsNoCompany,
  },

  // Grouped category and publication-related props
  categoryAndPublicationState: {
    withCategory,
    setWithCategory,
    category,
    setCategory,
    publicationGroup,
    setPublicationGroup,
    publication,
    setPublication,
    pubType,
    setPubType,
    selectedPubCategory,
    setSelectedPubCategory,
    categories: apiCategories,
  },

  // Grouped date-related props
  dateState: {
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    uploadFromDate,
    setUploadFromDate,
    uploadToDate,
    setUploadToDate,
  },

  // Grouped QC-related props
  qcState: { qc1Done, setQc1Done, qc1By, setQc1By, qc3Status, setQc3Status },

  // Grouped city and language-related props
  cityAndLanguageState: {
    selectedCity,
    setSelectedCity,
    selectedLanguages,
    setSelectedLanguages,
  },

  // Grouped media-related props
  mediaState: {
    photo,
    setPhoto,
    graph,
    setGraph,
    stitched,
    setStitched,
    tv,
    setTv,
    isContinued,
    setIsContinued,
    withChildren,
    setWithChildren,
    isAdvertisement,
    setIsAdvertisement,
    isWrongCropped,
    setIsWrongCropped,
  },

  // Grouped article-related props
  articleState: {
    articleId,
    setArticleId,
    systemArticleId,
    setSystemArticleId,
  },

  // Grouped pagination and search-related props
  paginationAndSearchState: {
    pageNumber,
    setPageNumber,
    searchKeyword,
    setSearchKeyword,
    bodySearch,
    setBodySearch,
    textInclude,
    setTextInclude,
  },

  // Tag filter state
  tagState: { selectedTags, setSelectedTags },

  // Grouped grid data-related props
  gridDataState: { gridDataLoading, fetchListArticleByQC1Print, setGridData },
}) => {
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const handleClear = () => {
    setSelectedClient("");
    setSelectedCompanies([]);
    setCategory("");
    setWithCategory("");
    setFromDate(formattedDate.split(" ")[0]);
    setToDate(formattedNextDay.split(" ")[0]);
    setSelectedCity([]);
    setSelectedLanguages([]);
    setUploadFromDate("");
    setUploadToDate("");
    setPublicationGroup("");
    setPublication([]);
    setPubType("");
    setQc1Done("0");
    setQc1By([]);
    setPhoto("");
    setGraph("");
    setStitched("");
    setTv("");
    setIsNoCompany(false);
    setArticleId("");
    setSystemArticleId("");
    setPageNumber("");
    setSearchKeyword("");
    setBodySearch(false);
    setBodySearch(false);
    setGridData([]);
    setWithChildren("N");
    setSelectedTags([]);
    setSelectedPubCategory([]);
    setIsAdvertisement("N");
  };

  const { priorityClients } = useSettings();

  const {
    cityData,
    pubGroupData,
    companyData,
    usersData: users,
    fetchCityData,
    fetchPubGroupData,
    fetchCompanyData,
    fetchUsersData,
  } = useStore();

  // users
  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  useEffect(() => {
    if (!pubGroupData.length) {
      fetchPubGroupData();
    }
  }, [pubGroupData, fetchPubGroupData]);

  // fetching city data separately to avoid re-fetching
  useEffect(() => {
    if (!cityData.length) fetchCityData();
  }, [fetchCityData]);

  // fetch in selection of client
  useEffect(() => {
    fetchCompanyData(selectedClient);
  }, [selectedClient, fetchCompanyData]);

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

  // browser identification
  const isFirefox =
    typeof navigator !== "undefined" &&
    navigator.userAgent.toLowerCase().includes("firefox");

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
          options={companyData || []}
          title="Company"
          height={35}
          selectedItems={selectedCompanies}
          setSelectedItems={setSelectedCompanies}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <YesOrNo
          isYN
          mapValue={categories}
          placeholder=" With Category"
          value={withCategory}
          setValue={setWithCategory}
          keyId={"value"}
          keyName={"title"}
          width="100%"
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <CustomSingleSelect
          dropdownToggleWidth="100%"
          dropdownWidth={200}
          keyId="name"
          keyName="name"
          options={apiCategories || []}
          title="Category"
          selectedItem={category}
          setSelectedItem={setCategory}
          height={35}
        />
      </Box>
      {/* <Box>
        <BaseDateRangePicker
          labelStart="Start Date"
          labelEnd="End Date"
          value={{ startDate: fromDate, endDate: toDate }}
          onChange={(value) => {
            setFromDate(value.startDate);
            setToDate(value.endDate);
          }}
          showTime={false}
        />
      </Box> */}
      <Box sx={{ minWidth: 220 }}>
        <BaseDatePicker
          label={"Article Start"}
          size="small"
          value={fromDate}
          onChange={(value) => setFromDate(value)}
          showTime={false}
          sx={{ width: "100%" }}
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <BaseDatePicker
          label={"Article End"}
          size="small"
          value={toDate}
          onChange={(value) => setToDate(value)}
          showTime={false}
          sx={{ width: "100%" }}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={250}
          keyId="cityId"
          keyName="cityName"
          options={cityData}
          selectedItems={selectedCity}
          setSelectedItems={setSelectedCity}
          title="Cities"
          height={35}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <Languages
          language={selectedLanguages}
          setLanguage={setSelectedLanguages}
          classes={classes}
        />
      </Box>

      {isFirefox ? (
        <>
          <Box sx={{ minWidth: 220 }}>
            <TextField
              type="date"
              label="Upload Start Date"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              InputProps={{ style: { fontSize: "0.9em" } }}
              value={uploadFromDate.split("T")[0]}
              onChange={(e) => {
                const date = e.target.value;
                setUploadFromDate(`${date}T00:00`);
              }}
            />
          </Box>
          <Box sx={{ minWidth: 220 }}>
            <TextField
              type="date"
              label="Upload End Date"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              InputProps={{ style: { fontSize: "0.9em" } }}
              value={uploadToDate.split("T")[0]}
              onChange={(e) => {
                const date = e.target.value;
                setUploadToDate(`${date}T23:59`);
              }}
            />
          </Box>
        </>
      ) : (
        <>
          <Box sx={{ minWidth: 220 }}>
            <TextField
              type="datetime-local"
              label="Upload Start"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              InputProps={{ style: { fontSize: "0.9em" } }}
              value={uploadFromDate}
              onChange={(e) => {
                const value = e.target.value;
                const dateOnly = value.split("T")[0];
                setUploadFromDate(`${dateOnly}T00:00`);
              }}
            />
          </Box>

          <Box sx={{ minWidth: 220 }}>
            <TextField
              type="datetime-local"
              label="Upload End"
              size="small"
              fullWidth
              InputLabelProps={{ shrink: true }}
              InputProps={{ style: { fontSize: "0.9em" } }}
              value={uploadToDate}
              onChange={(e) => {
                const value = e.target.value;
                const dateOnly = value.split("T")[0];
                setUploadToDate(`${dateOnly}T23:59`);
              }}
            />
          </Box>
        </>
      )}

      <Box sx={{ minWidth: 220 }}>
        <CustomSingleSelect
          dropdownToggleWidth="100%"
          dropdownWidth={250}
          keyId="pubGroupId"
          keyName="pubGroupName"
          options={pubGroupData || []}
          title="Publication Group"
          selectedItem={publicationGroup}
          setSelectedItem={setPublicationGroup}
          height={35}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <Publication
          publicationGroup={publicationGroup}
          publication={publication}
          setPublication={setPublication}
          classes={classes}
          width="100%"
          dropdownWidth={400}
          placement="bottom"
          isMultiple={true}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <YesOrNo
          isYN
          mapValue={pubTypes}
          placeholder="PubType"
          value={pubType}
          setValue={setPubType}
          keyId={"value"}
          keyName={"title"}
          width="100%"
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={250}
          keyId="code"
          keyName="name"
          options={pubCategory || []}
          title="PubCategory"
          height={35}
          selectedItems={selectedPubCategory}
          setSelectedItems={setSelectedPubCategory}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <Qc1All
          qc1done={qc1Done}
          setQc1done={setQc1Done}
          classes={classes}
          qc1Array={qc1ArrayWithPartially}
        />
      </Box>

      <Box sx={{ minWidth: 220 }}>
        <CustomMultiSelect
          dropdownToggleWidth="100%"
          dropdownWidth={200}
          keyId="userName"
          keyName="userName"
          options={users || []}
          title="qc1By"
          height={35}
          selectedItems={qc1By}
          setSelectedItems={setQc1By}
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
          mapValue={["Yes", "No", "All"]}
          placeholder="Stitch"
          value={stitched}
          setValue={setStitched}
          width="100%"
        />
      </Box>

      {/* non imp dropdowns */}
      {/* non imp dropdowns */}
      {showMoreFilters && (
        <>
          <Box sx={{ minWidth: 220 }}>
            <YesOrNo
              classes={classes}
              mapValue={["Yes", "No", "All"]}
              placeholder="Photo"
              value={photo}
              setValue={setPhoto}
              width="100%"
            />
          </Box>
          <Box sx={{ minWidth: 220 }}>
            <YesOrNo
              classes={classes}
              mapValue={[
                { id: "N", value: "No" },
                { id: "Y", value: "Yes" },
              ]}
              isYN
              keyId="id"
              keyName="value"
              width="100%"
              placeholder="Advertise"
              value={isAdvertisement}
              setValue={setIsAdvertisement}
            />
          </Box>
          <Box sx={{ minWidth: 220 }}>
            <YesOrNo
              classes={classes}
              mapValue={["Yes", "No", "All"]}
              placeholder="Graph"
              value={graph}
              setValue={setGraph}
              width="100%"
            />
          </Box>

          <Box sx={{ minWidth: 220 }}>
            <YesOrNo
              classes={classes}
              mapValue={["Yes", "No", "All"]}
              placeholder="TV"
              value={tv}
              setValue={setTv}
              width="100%"
            />
          </Box>

          <Box sx={{ minWidth: 220 }}>
            <YesOrNo
              classes={classes}
              mapValue={["Yes", "No", "All"]}
              placeholder="Continue"
              value={isContinued}
              setValue={setIsContinued}
              width="100%"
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

          <Box sx={{ minWidth: 220 }}>
            <YesOrNo
              classes={classes}
              mapValue={["Yes", "No"]}
              placeholder="Wrong Cropped"
              value={isWrongCropped}
              setValue={setIsWrongCropped}
              width="100%"
            />
          </Box>

          <Box sx={{ minWidth: 220, display: "flex", alignItems: "center" }}>
            <FormGroup>
              <FormControlLabel
                label={
                  <Typography variant="h6" fontSize={"0.9em"}>
                    No Company
                  </Typography>
                }
                control={
                  <Checkbox
                    size="small"
                    checked={isNoCompany}
                    onChange={() => setIsNoCompany((prev) => !prev)}
                  />
                }
              />
            </FormGroup>
          </Box>

          <Box sx={{ minWidth: 220, display: "flex", alignItems: "center" }}>
            <FormGroup>
              <FormControlLabel
                label={
                  <Typography variant="h6" fontSize={"0.9em"}>
                    Include Text
                  </Typography>
                }
                control={
                  <Checkbox
                    size="small"
                    checked={textInclude}
                    onChange={() => setTextInclude((prev) => !prev)}
                  />
                }
              />
            </FormGroup>
          </Box>
        </>
      )}
      <Box sx={{ minWidth: 220 }}>
        <CustomTextField
          placeholder={"ArticleId"}
          type={"text"}
          width="100%"
          value={articleId}
          setValue={setArticleId}
          isMediumSize
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomTextField
          placeholder={"SystemId"}
          width="100%"
          value={systemArticleId}
          setValue={setSystemArticleId}
          isMediumSize
        />
      </Box>
      <Box sx={{ minWidth: 220 }}>
        <CustomTextField
          placeholder={"Page"}
          type={"number"}
          width="100%"
          value={pageNumber}
          setValue={setPageNumber}
          isMediumSize
        />
      </Box>
      <Box sx={{ minWidth: 220, gridColumn: "span 2" }}>
        <TextField
          size="small"
          label="Search Keyword"
          placeholder="Search keyword..."
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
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
          variant="text"
          startIcon={<MoreHorizIcon />}
          onClick={() => setShowMoreFilters((prev) => !prev)}
        >
          {showMoreFilters ? "Less" : "More"}
        </Button>
        <Button
          size="small"
          onClick={handleClear}
          variant="outlined"
          startIcon={<Clear />}
          sx={{ height: 35 }}
        >
          Clear
        </Button>
        <Button
          onClick={() => fetchListArticleByQC1Print(null, null, false)}
          sx={{ display: "flex", alignItems: "center", gap: 1, height: 35 }}
          variant={gridDataLoading ? "outlined" : "contained"}
          size="small"
          disabled={gridDataLoading}
          startIcon={
            gridDataLoading ? <CircularProgress size={"1em"} /> : <Search />
          }
        >
          search
        </Button>
      </Box>
    </Box>
  );
};

SearchFilters.propTypes = {
  classes: PropTypes.object.isRequired,

  // Client and Company-related props
  clientState: PropTypes.shape({
    selectedClient: PropTypes.string.isRequired,
    setSelectedClient: PropTypes.func.isRequired,
    selectedCompanies: PropTypes.array.isRequired,
    setSelectedCompanies: PropTypes.func.isRequired,
    isNoCompany: PropTypes.bool.isRequired,
    setIsNoCompany: PropTypes.func.isRequired,
  }).isRequired,

  // Category and Publication-related props
  categoryAndPublicationState: PropTypes.shape({
    withCategory: PropTypes.string.isRequired,
    setWithCategory: PropTypes.func.isRequired,
    category: PropTypes.string,
    setCategory: PropTypes.func.isRequired,
    publicationGroup: PropTypes.string.isRequired,
    setPublicationGroup: PropTypes.func.isRequired,
    publication: PropTypes.array.isRequired,
    setPublication: PropTypes.func.isRequired,
    pubType: PropTypes.string.isRequired,
    setPubType: PropTypes.func.isRequired,
    selectedPubCategory: PropTypes.array.isRequired,
    setSelectedPubCategory: PropTypes.func.isRequired,
    categories: PropTypes.array,
  }).isRequired,

  // Date-related props
  dateState: PropTypes.shape({
    fromDate: PropTypes.any.isRequired,
    setFromDate: PropTypes.func.isRequired,
    toDate: PropTypes.any.isRequired,
    setToDate: PropTypes.func.isRequired,
    uploadFromDate: PropTypes.any,
    setUploadFromDate: PropTypes.func.isRequired,
    uploadToDate: PropTypes.any,
    setUploadToDate: PropTypes.func.isRequired,
  }).isRequired,

  // QC-related props
  qcState: PropTypes.shape({
    qc1Done: PropTypes.string.isRequired,
    setQc1Done: PropTypes.func.isRequired,
    qc1By: PropTypes.array.isRequired,
    setQc1By: PropTypes.func.isRequired,
    qc3Status: PropTypes.bool.isRequired,
    setQc3Status: PropTypes.func.isRequired,
  }).isRequired,

  // City and Language-related props
  cityAndLanguageState: PropTypes.shape({
    selectedCity: PropTypes.array.isRequired,
    setSelectedCity: PropTypes.func.isRequired,
    selectedLanguages: PropTypes.array.isRequired,
    setSelectedLanguages: PropTypes.func.isRequired,
  }).isRequired,

  // Media-related props
  mediaState: PropTypes.shape({
    photo: PropTypes.string.isRequired,
    setPhoto: PropTypes.func.isRequired,
    graph: PropTypes.string.isRequired,
    setGraph: PropTypes.func.isRequired,
    stitched: PropTypes.string.isRequired,
    setStitched: PropTypes.func.isRequired,
    tv: PropTypes.string.isRequired,
    setTv: PropTypes.func.isRequired,
    isContinued: PropTypes.string.isRequired,
    setIsContinued: PropTypes.func.isRequired,
    withChildren: PropTypes.string,
    setWithChildren: PropTypes.func,
    isAdvertisement: PropTypes.string.isRequired,
    setIsAdvertisement: PropTypes.func.isRequired,
    isWrongCropped: PropTypes.string.isRequired,
    setIsWrongCropped: PropTypes.func.isRequired,
  }).isRequired,

  // Article-related props
  articleState: PropTypes.shape({
    articleId: PropTypes.string.isRequired,
    setArticleId: PropTypes.func.isRequired,
    systemArticleId: PropTypes.string.isRequired,
    setSystemArticleId: PropTypes.func.isRequired,
  }).isRequired,

  // Pagination and Search-related props
  paginationAndSearchState: PropTypes.shape({
    pageNumber: PropTypes.string.isRequired,
    setPageNumber: PropTypes.func.isRequired,
    searchKeyword: PropTypes.string.isRequired,
    setSearchKeyword: PropTypes.func.isRequired,
    bodySearch: PropTypes.bool.isRequired,
    setBodySearch: PropTypes.func.isRequired,
    textInclude: PropTypes.bool,
    setTextInclude: PropTypes.func,
  }).isRequired,

  // Tag filter state
  tagState: PropTypes.shape({
    selectedTags: PropTypes.array.isRequired,
    setSelectedTags: PropTypes.func.isRequired,
  }).isRequired,

  // Grid Data-related props
  gridDataState: PropTypes.shape({
    gridDataLoading: PropTypes.bool.isRequired,
    fetchListArticleByQC1Print: PropTypes.func.isRequired,
    setGridData: PropTypes.func.isRequired,
  }).isRequired,
};

export default SearchFilters;
