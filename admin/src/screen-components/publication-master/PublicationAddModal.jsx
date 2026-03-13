import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  TextField,
  Divider,
  CircularProgress,
  Grid,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import YesOrNo from "../../@core/YesOrNo";
import axiosInstance from "../../../axiosConfig";
import useDropdowns from "../../hooks/useDropdowns";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import {
  editionTypes,
  publicationCategories,
  pubTypesAll,
} from "../../constants/dataArray";
import { snack } from "../../@core/providers/SnackProvider";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const PublicationAddModal = ({ open, handleClose, screen }) => {
  const classes = useStyle();
  const [formData, setFormData] = useState({
    publicationName: "",
    shortPublication: "",
    actualPublication: "",
  });

  const [publicationGroup, setPublicationGroup] = useState("");
  const [city, setCity] = useState("");
  const [pubType, setPubType] = useState("");
  const [pubCategory, setPubCategory] = useState("");
  const [editionType, setEditionType] = useState("");
  const [language, setLanguage] = useState("");
  const [state, setState] = useState("");

  const [insertLoading, setInsertLoading] = useState(false);
  const [isAllSatisfied, setIsAllSatisfied] = useState(false);

  const {
    cityArray: cities,
    pubGroupArray: publicationGroups,
    stateArray: states,
    languageArray,
  } = useDropdowns();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  useEffect(() => {
    const isBaseFieldsFilled =
      formData.publicationName &&
      formData.shortPublication &&
      formData.actualPublication;

    if (!isBaseFieldsFilled) {
      setIsAllSatisfied(false);
      return;
    }

    const areAllFieldsFilled =
      city && pubCategory && pubType && editionType && language;

    if (screen === "print") {
      setIsAllSatisfied(!!(publicationGroup && state && areAllFieldsFilled));
    } else {
      setIsAllSatisfied(areAllFieldsFilled);
    }
  }, [
    formData.publicationName,
    formData.shortPublication,
    formData.actualPublication,
    publicationGroup,
    city,
    state,
    pubCategory,
    pubType,
    editionType,
    language,
    screen,
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAllSatisfied) {
      snack.error("Please fill all the fields.");
      return;
    }
    try {
      setInsertLoading(true);
      const requestData = {
        pubName: formData.publicationName,
        actualPub: formData.actualPublication,
        shortPub: formData.shortPublication,
      };

      if (screen === "print") {
        requestData.stateId = Number(state);
        requestData.pubGroupId = publicationGroup;
        requestData.cityId = city;
        requestData.pubCategory = pubCategory;
        requestData.pubType = pubType?.toLowerCase();
        requestData.editionType = editionType;
        requestData.language = language;
      }
      const endpoint =
        screen === "print" ? "/addPublication" : "/addOnlinePublication";
      const response = await axiosInstance.post(endpoint, requestData);

      if (response.data.processStatus.statusCode === 1) {
        snack.success(response.data.processStatus.message);
        setFormData({
          publicationName: "",
          actualPublication: "",
          shortPublication: "",
        });
        setPublicationGroup("");
        setCity("");
        setState("");
        setPubType("");
        setPubCategory("");
        setEditionType("");
        setLanguage("");
        handleClose();
      } else {
        snack.error(response.data.processStatus.message);
      }
    } catch (error) {
      snack.error("Something went wrong");
    } finally {
      setInsertLoading(false);
    }
  };

  const textFields = [
    {
      label: "Publication Name",
      name: "publicationName",
      value: formData.publicationName,
    },
    {
      label: "Short Publication",
      name: "shortPublication",
      value: formData.shortPublication,
    },
    {
      label: "Actual Publication",
      name: "actualPublication",
      value: formData.actualPublication,
    },
  ];

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title={"Add Publication"}
      showCloseIcon
    >
      <Box
        component={"form"}
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 1 }}
      >
        <Grid container spacing={2}>
          {textFields.map((item, index) => (
            <Grid item xs={12} md={6} key={index}>
              <TextField
                label={item.label}
                name={item.name}
                value={item.value}
                onChange={handleChange}
                fullWidth
                size="small"
                required
              />
            </Grid>
          ))}

          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              dropdownWidth={378}
              keyId="cityId"
              keyName="cityName"
              options={cities}
              dropdownToggleWidth={"100%"}
              title="City"
              selectedItem={city}
              setSelectedItem={setCity}
              height={40}
              isRequired
            />
          </Grid>

          {screen === "print" && (
            <>
              <Grid item xs={12} md={6}>
                <CustomSingleSelect
                  dropdownWidth={378}
                  keyId="pubGroupId"
                  keyName="pubGroupName"
                  options={publicationGroups}
                  dropdownToggleWidth={"100%"}
                  title="Publication Group"
                  selectedItem={publicationGroup}
                  setSelectedItem={setPublicationGroup}
                  height={40}
                  isRequired
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <CustomSingleSelect
                  dropdownWidth={378}
                  keyId="stateId"
                  keyName="stateName"
                  options={states}
                  dropdownToggleWidth={"100%"}
                  title="State"
                  selectedItem={state}
                  setSelectedItem={setState}
                  height={40}
                  isRequired
                />
              </Grid>
            </>
          )}

          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              dropdownWidth={378}
              keyId="id"
              keyName="title"
              options={publicationCategories}
              dropdownToggleWidth={"100%"}
              title="Pub Category"
              selectedItem={pubCategory}
              setSelectedItem={setPubCategory}
              height={40}
              isRequired
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <YesOrNo
              mapValue={pubTypesAll}
              placeholder="Pub Type"
              classes={classes}
              value={pubType}
              setValue={setPubType}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              dropdownWidth={378}
              keyId="id"
              keyName="name"
              options={editionTypes}
              dropdownToggleWidth={"100%"}
              title="Edition"
              selectedItem={editionType}
              setSelectedItem={setEditionType}
              height={40}
              isRequired
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              dropdownWidth={378}
              keyId="id"
              keyName="name"
              options={languageArray}
              dropdownToggleWidth={"100%"}
              title="Language"
              selectedItem={language}
              setSelectedItem={setLanguage}
              height={40}
              isRequired
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 1 }} />
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1,
          }}
        >
          <Button onClick={handleClose} variant="outlined" size="small">
            Cancel
          </Button>
          <Button
            type="submit"
            variant={insertLoading ? "outlined" : "contained"}
            size="small"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {insertLoading && <CircularProgress size={"1em"} />}
            Add
          </Button>
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

PublicationAddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  screen: PropTypes.string,
};
export default PublicationAddModal;
