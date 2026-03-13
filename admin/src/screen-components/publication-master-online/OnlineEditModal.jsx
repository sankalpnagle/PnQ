import PropTypes from "prop-types";
import { Box, Divider, Tabs, Tab, CircularProgress, Grid } from "@mui/material";
import CustomTextField from "../../@core/CutsomTextField";
import { useEffect, useState } from "react";
import YesOrNo from "../../@core/YesOrNo";
import { makeStyles } from "@mui/styles";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import OnlineOtherInfo from "./OnlineOtherInfo";
import FormAction from "./FormAction";
import toast from "react-hot-toast";
import {
  editionTypes,
  publicationCategories,
  pubTypesAll,
} from "../../constants/dataArray";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import {
  getPublicationInfo,
  updatePublicationInfo,
} from "../../api/masters/publicationMaster";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import useDropdowns from "../../hooks/useDropdowns";
import { getLanguageValue } from "../../utils/getLanguageValue";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const OnlineEditModal = ({ open, handleClose, row }) => {
  const classes = useStyle();
  const [publicationID, setPublicationID] = useState("");
  const [publicationName, setPublicationName] = useState("");
  const [publicationCategory, setPublicationCategory] = useState("");
  const [publicationType, setPublicationType] = useState("");
  const [type, setType] = useState("");
  const [actualPublication, setActualPublication] = useState("");
  const [city, setCity] = useState("");
  const [language, setLanguage] = useState("");
  const [editionType, setEditionType] = useState("");
  const [shortPublication, setShortPublication] = useState("");
  const [active, setActive] = useState("");
  const [populate, setPopulate] = useState("");
  const [clusters, setClusters] = useState([]);

  // Online specific
  const [fullCoverage, setFullCoverage] = useState("");
  const [sortOrder, setSortOrder] = useState("");

  const [publicationData, setPublicationData] = useState(null);

  const { cityArray, languageArray } = useDropdowns();
  const { data: clusterData } = useFetchMongoData(
    `/clusterMaster?clusterType=online`
  );
  const clusterArrayToMap = clusterData?.responseData?.data || [];

  const [selectedTab, setSelectedTab] = useState(0);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchPublicationData = async () => {
    try {
      setFetchLoading(true);
      const publicationDataLocal = await getPublicationInfo(
        "online",
        row?.publicationId
      );

      setPublicationData(publicationDataLocal);
      setPublicationID(publicationDataLocal?.publicationId);
      setPublicationName(publicationDataLocal?.publicationName);
      setShortPublication(publicationDataLocal?.shortPublication);
      setActualPublication(publicationDataLocal?.actualPublication);
      setPublicationType(publicationDataLocal?.publicationType);
      setPublicationCategory(publicationDataLocal?.publicationCategory);
      setEditionType(publicationDataLocal?.editionType);
      setCity(publicationDataLocal?.cityId);
      setLanguage(publicationDataLocal?.languageCode);
      setType(publicationDataLocal?.newType);
      setPopulate(publicationDataLocal?.isPopulate === "Y" ? "Yes" : "No");
      setActive(publicationDataLocal?.isActive === "Y" ? "Yes" : "No");
      setClusters(
        (publicationDataLocal?.clusterIds &&
          publicationDataLocal?.clusterIds?.split(",")) ||
          []
      );
      setFullCoverage(publicationDataLocal?.fullCoverage ? "Yes" : "No");
      setSortOrder(publicationDataLocal?.sortOrder);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    if (open && row) {
      fetchPublicationData();
    }
  }, [open, row]);

  const handleChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!publicationID) {
      toast.error("Publication ID is required.");
    }
    try {
      const getYN = (value) => {
        if (value === "Yes") return "Y";
        else if (value === "No") return "N";
      };
      setUpdateLoading(true);
      const requestData = {
        publicationId: row?.publicationId,
      };
      if (publicationName !== publicationData?.publicationName) {
        requestData.publicationName = publicationName;
      }
      if (shortPublication !== publicationData?.shortPublication) {
        requestData.shortPublication = shortPublication;
      }
      if (actualPublication !== publicationData?.actualPublication) {
        requestData.actualPublication = actualPublication;
      }
      if (publicationType !== publicationData?.publicationType) {
        requestData.publicationType = publicationType?.toLowerCase();
      }
      if (publicationCategory !== publicationData?.publicationCategory) {
        requestData.publicationCategory = publicationCategory;
      }
      if (editionType !== publicationData?.editionType) {
        requestData.editionType = editionType;
      }
      if (city !== publicationData?.cityId) {
        requestData.cityId = city;
      }

      if (
        JSON.stringify(clusters) !== JSON.stringify(publicationData?.clusterIds)
      ) {
        requestData.clusterIds = clusters.join(",");
      }

      if (type !== publicationData?.newType) {
        requestData.newType = type;
      }

      if (language !== publicationData?.language) {
        requestData.languageCode = language;
        requestData.language = getLanguageValue(language, "idToName");
      }

      if (getYN(populate) !== publicationData?.isPopulate) {
        requestData.isPopulate = getYN(populate);
      }
      if (getYN(active) !== publicationData?.isActive) {
        requestData.isActive = getYN(active);
      }

      // Online specific
      if ((fullCoverage === "Yes") !== publicationData?.fullCoverage) {
        requestData.fullCoverage = Boolean(fullCoverage === "Yes");
      }
      if (sortOrder !== publicationData?.sortOrder) {
        requestData.sortOrder = Number(sortOrder);
      }

      const response = await updatePublicationInfo("online", requestData);
      if (response.statusCode === 1) {
        toast.success(response.message);
        setFullCoverage("");
        setSortOrder("");
        setPublicationData(null);
        fetchPublicationData();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title={`Update - Online Publication Master`}
      size="sm"
    >
      <Tabs
        value={selectedTab}
        onChange={handleChange}
        aria-label="publication tabs"
      >
        <Tab label="Publication Info" />
        <Tab label="Other Info" />
      </Tabs>
      {!selectedTab ? (
        fetchLoading ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Box
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 1 }}
            component="form"
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  value={publicationID}
                  setValue={setPublicationID}
                  placeholder={"Publication ID"}
                  type={"text"}
                  isDisabled
                  isMediumSize
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  value={publicationName}
                  setValue={setPublicationName}
                  placeholder={"Publication Name"}
                  type={"text"}
                  isMediumSize
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  value={shortPublication}
                  setValue={setShortPublication}
                  placeholder={"Short Pub ID"}
                  type={"text"}
                  isMediumSize
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  value={actualPublication}
                  setValue={setActualPublication}
                  placeholder={"Publication"}
                  type={"text"}
                  isMediumSize
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomSingleSelect
                  dropdownToggleWidth={`100%`}
                  dropdownWidth={"100%"}
                  keyId="id"
                  keyName="title"
                  options={publicationCategories}
                  selectedItem={publicationCategory}
                  setSelectedItem={setPublicationCategory}
                  title="Pub Category"
                  height={35}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={pubTypesAll}
                  placeholder="Pub Type"
                  classes={classes}
                  value={publicationType}
                  setValue={setPublicationType}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["YPT", "TPT", "POST"]}
                  placeholder="Type"
                  classes={classes}
                  value={type}
                  setValue={setType}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomSingleSelect
                  dropdownToggleWidth={`100%`}
                  dropdownWidth={"100%"}
                  keyId="cityId"
                  keyName="cityName"
                  options={cityArray}
                  selectedItem={city}
                  setSelectedItem={setCity}
                  title="City"
                  height={35}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomSingleSelect
                  dropdownToggleWidth={`100%`}
                  dropdownWidth={"100%"}
                  keyId="id"
                  keyName="name"
                  options={languageArray}
                  selectedItem={language}
                  setSelectedItem={setLanguage}
                  title="Language"
                  height={35}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomMultiSelect
                  dropdownToggleWidth={"100%"}
                  dropdownWidth={355}
                  keyId="clusterId"
                  keyName="clusterName"
                  options={clusterArrayToMap}
                  selectedItems={clusters}
                  setSelectedItems={setClusters}
                  title="Cluster"
                  height={35}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomSingleSelect
                  dropdownToggleWidth={`100%`}
                  dropdownWidth={"100%"}
                  keyId="id"
                  keyName="name"
                  options={editionTypes}
                  selectedItem={editionType}
                  setSelectedItem={setEditionType}
                  title="Edition"
                  height={35}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["Yes", "No"]}
                  placeholder="Populate"
                  classes={classes}
                  value={populate}
                  setValue={setPopulate}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["Yes", "No"]}
                  placeholder="Full Coverage"
                  classes={classes}
                  value={fullCoverage}
                  setValue={setFullCoverage}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  value={sortOrder}
                  setValue={setSortOrder}
                  placeholder={"Sort Order"}
                  type={"number"}
                  isMediumSize
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["Yes", "No"]}
                  placeholder="Active"
                  classes={classes}
                  value={active}
                  setValue={setActive}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 1 }} />
            <FormAction
              handleClose={handleClose}
              updateLoading={updateLoading}
            />
          </Box>
        )
      ) : (
        <OnlineOtherInfo
          handleClose={handleClose}
          publicationId={row?.publicationId}
          tabValue={selectedTab}
        />
      )}
    </BaseSlideModal>
  );
};

OnlineEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.shape({
    publicationId: PropTypes.string,
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
  }).isRequired,
};

export default OnlineEditModal;
