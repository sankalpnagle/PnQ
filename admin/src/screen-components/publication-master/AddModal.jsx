import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Divider,
  Tabs,
  Tab,
  CircularProgress,
  Grid,
} from "@mui/material";
import { styled } from "@mui/system";
import CustomTextField from "../../@core/CutsomTextField";
import { useEffect, useState } from "react";
import YesOrNo from "../../@core/YesOrNo";
import { makeStyles } from "@mui/styles";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import OtherInfo from "./OtherInfo";
import FormAction from "./FormAction";
import toast from "react-hot-toast";
import {
  editionTypes,
  publicationCategories,
  pubTypesAll,
  zones,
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

const FieldWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  margin: theme.spacing(0.2),
  padding: theme.spacing(1),
  border: `1px solid ${theme.palette.primary.main}`,
  borderRadius: theme.shape.borderRadius,
  boxShadow: `0 4px 8px rgba(0, 0, 0, 0.1)`,
  transition: "all 0.5s ease-in-out",
  "&:hover": {
    boxShadow: `0 6px 12px rgba(0, 0, 0, 0.2)`,
    // transform: "scale(1.001)",
  },
  backgroundColor: theme.palette.background.default,
}));
const FieldLabel = styled(Typography)(({ theme }) => ({
  fontSize: "1em",
  color: theme.palette.text.secondary,
  fontWeight: "500",
  whiteSpace: "nowrap",
  minWidth: 150,
  overflow: "hidden",
  // textOverflow: "ellipsis",
  [theme.breakpoints.down("sm")]: {
    fontSize: "0.75em",
    width: "auto",
  },
  [theme.breakpoints.up("md")]: {
    fontSize: "0.875em",
    width: "auto",
  },
  [theme.breakpoints.up("lg")]: {
    fontSize: "1em",
    minWidth: 170,
  },
  textAlign: "left",
  padding: theme.spacing(0.5),
}));
const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));
const AddModal = ({ open, handleClose, row, screen }) => {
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
  const [groupPublication, setGroupPublication] = useState("");
  const [temporary, setTemporary] = useState("");
  const [active, setActive] = useState("");
  const [zone, setZone] = useState("");
  const [populate, setPopulate] = useState("");
  const [clusters, setClusters] = useState([]);

  // * special for online
  const [fullCoverage, setFullCoverage] = useState("");
  const [sortOrder, setSortOrder] = useState("");

  const [publicationData, setPublicationData] = useState(null);

  const { cityArray, languageArray, pubGroupArray } = useDropdowns();
  const { data: clusterData } = useFetchMongoData(
    `/clusterMaster?clusterType=${screen}`
  );
  const clusterArrayToMap = clusterData?.responseData?.data || [];

  const [selectedTab, setSelectedTab] = useState(0);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchPublicationData = async () => {
    try {
      setFetchLoading(true);
      const publicationDataLocal = await getPublicationInfo(
        screen,
        row?.publicationId
      );

      setPublicationData(publicationDataLocal);
      setPublicationID(publicationDataLocal?.publicationId);
      setPublicationName(publicationDataLocal?.publicationName);
      setShortPublication(publicationDataLocal?.shortPublication);
      setActualPublication(publicationDataLocal?.actualPublication);
      setPublicationType(publicationDataLocal?.publicationType);
      setPublicationCategory(publicationDataLocal?.publicationCategory);
      setGroupPublication(publicationDataLocal?.publicationGroupID);
      setEditionType(publicationDataLocal?.editionType);
      setCity(publicationDataLocal?.cityId);
      setZone(publicationDataLocal?.zone);
      setLanguage(publicationDataLocal?.languageCode);
      setType(publicationDataLocal?.newsType || publicationDataLocal?.newType);
      setPopulate(publicationDataLocal?.isPopulate === "Y" ? "Yes" : "No");
      setActive(publicationDataLocal?.isActive === "Y" ? "Yes" : "No");
      setTemporary(publicationDataLocal?.isTemporary === "Y" ? "Yes" : "No");
      setClusters(
        (publicationDataLocal?.clusterIds &&
          publicationDataLocal?.clusterIds?.split(",")) ||
          []
      );

      // * for online only
      if (screen === "online") {
        setFullCoverage(publicationDataLocal?.fullCoverage ? "Yes" : "No");
        setSortOrder(publicationDataLocal?.sortOrder);
      }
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
      // * function which returns a yes no to y n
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
      if (groupPublication !== publicationData?.publicationGroupID) {
        requestData.publicationGroupID = groupPublication;
      }
      if (editionType !== publicationData?.editionType) {
        requestData.editionType = editionType;
      }
      if (city !== publicationData?.cityId) {
        requestData.cityId = city;
      }
      if (zone !== publicationData?.zone) {
        requestData.zone = zone;
      }
      // if (clusters !== publicationData?.clusters) {
      //   requestData.clusterIds = clusters?.join(",");
      // }

      if (
        JSON.stringify(clusters) !== JSON.stringify(publicationData?.clusterIds)
      ) {
        requestData.clusterIds = clusters.join(",");
      }

      const newsTypeKey = screen === "online" ? "newType" : "newsType";
      if (type !== publicationData?.[newsTypeKey]) {
        requestData[newsTypeKey] = type;
      }

      if (language !== publicationData?.language) {
        requestData.languageCode = language;
        requestData.language = getLanguageValue(language, "idToName");
      }

      if (getYN(populate) !== publicationData?.isPopulate) {
        requestData.isPopulate = populate;
      }
      if (getYN(active) !== publicationData?.isActive) {
        requestData.isActive = getYN(active);
      }
      if (getYN(populate) !== publicationData?.isPopulate) {
        requestData.isPopulate = getYN(populate);
      }

      // * only print related
      if (screen === "print") {
        if (getYN(temporary) !== publicationData?.isTemporary) {
          requestData.isTemporary = getYN(temporary);
        }
      }

      // * only online related
      if (screen === "online") {
        if ((fullCoverage === "Yes") !== publicationData?.fullCoverage) {
          requestData.fullCoverage = Boolean(fullCoverage === "Yes");
        }
        if (sortOrder !== publicationData?.sortOrder) {
          requestData.sortOrder = Number(sortOrder);
        }
      }
      const response = await updatePublicationInfo(screen, requestData);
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
      title={`Update - Publication Master`}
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
                <CustomSingleSelect
                  dropdownToggleWidth={`100%`}
                  dropdownWidth={"100%"}
                  keyId="pubGroupId"
                  keyName="pubGroupName"
                  options={pubGroupArray}
                  selectedItem={groupPublication}
                  setSelectedItem={setGroupPublication}
                  title="Publication Group ID"
                  height={35}
                />
              </Grid>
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
              {screen === "print" && (
                <Grid item xs={12} md={6}>
                  <YesOrNo
                    mapValue={zones}
                    placeholder="Zone"
                    classes={classes}
                    value={zone}
                    setValue={setZone}
                  />
                </Grid>
              )}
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
              {screen === "online" && (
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
              )}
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
              {screen === "print" && (
                <Grid item xs={12} md={6}>
                  <YesOrNo
                    mapValue={["Yes", "No"]}
                    placeholder="Temporary"
                    classes={classes}
                    value={temporary}
                    setValue={setTemporary}
                  />
                </Grid>
              )}
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["Yes", "No"]}
                  placeholder="Populate"
                  classes={classes}
                  value={populate}
                  setValue={setPopulate}
                />
              </Grid>
              {screen === "online" && (
                <>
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
                </>
              )}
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
        <OtherInfo
          FieldWrapper={FieldWrapper}
          FieldLabel={FieldLabel}
          handleClose={handleClose}
          publicationId={row?.publicationId}
          tabValue={selectedTab}
          screen={screen}
        />
      )}
    </BaseSlideModal>
  );
};

AddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.shape({
    publicationId: PropTypes.string,
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
  }).isRequired,
  screen: PropTypes.string,
};
export default AddModal;
