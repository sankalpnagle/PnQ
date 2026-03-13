import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import BaseDatePicker from "../../../@core/MUI-Core/BaseDatePicker";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  TextField,
  Typography,
  Stack,
  alpha,
  IconButton,
  FormControlLabel,
  Checkbox,
  Grid,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import CustomSingleSelect from "../../../@core/CustomSingleSelect2";
import ImageUploadPreview from "./ImagePicker";
import { getRecentTags, saveTag } from "./utils";
import useDropdowns from "../../../hooks/useDropdowns";
import useFetchMongoData from "../../../hooks/useFetchMongoData";
import {
  checkPrintAdhocExists,
  getCityDetailsFromPub,
  insertPrintAdhoc,
  languageFromPublication,
} from "../../../api/adhocUploadDump/upload/print";
import toast from "react-hot-toast";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import LoadingTextField from "./print/LoadingTextField";
import useUserWisePublications from "./print/useUserWisePublications";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import usePermissions from "../../../hooks/usePermissions";

import { getIdFromLanguage, getObj } from "./print/helper";
import { useApiQuery } from "../../../hooks/useApiQuery";
import ImageCarousel from "./ImageCarousel";

const AddNewPrintArticle = ({ open, onClose }) => {
  const [formFields, setFormFields] = useState({
    headline: "",
    date: "",
    city: "",
    publicationName: "",
    pageNumber: "",
    tags: [],
    company: "",
    language: "",
  });
  const TAGS_KEY = "recent_print_tags";

  const { cityArray, languageArray, companyArray } = useDropdowns();
  const { data: userWisePubData } = useUserWisePublications();
  const { buttonsPermission } = usePermissions("AdhocUploadDump");
  const [recentTags, setRecentTags] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [langLoading, setLangLoading] = useState(false);
  const [isCitPubReversed, setIsCityPubReversed] = useState(false);
  const [cityDetails, setCityDetails] = useState({
    loading: false,
    details: { cityId: "", cityName: "" },
  });
  const [insertLoading, setInsertLoading] = useState(false);
  const [isShowIfAvailable, setIsShowIfAvailable] = useState(true);

  const { data } = useFetchMongoData(
    `/cityWisePrintPubs?cityId=${formFields.city}`,
    !!formFields.city,
  );
  const publications = useMemo(
    () => data?.responseData?.data?.result || [],
    [data],
  );

  const {
    data: articleDisplay,
    isLoading,
    isError,
    error,
  } = useApiQuery({
    key: "printAdhocExists",
    apiFn: checkPrintAdhocExists,
    params: {
      date: formatMediaDate(formFields.date, "print"),
      publicationId: formFields.publicationName,
      pageNumber: formFields.pageNumber,
    },
    enabled:
      isShowIfAvailable &&
      Boolean(formFields?.date) &&
      Boolean(formFields?.publicationName) &&
      Boolean(formFields?.pageNumber),
  });

  useEffect(() => {
    const getLangsFromPub = async () => {
      try {
        setLangLoading(true);

        const response = await languageFromPublication(
          formFields.publicationName,
        );
        setFormFields((pre) => ({
          ...pre,
          language: response,
        }));
      } catch (error) {
        console.error(error.message);
      } finally {
        setLangLoading(false);
      }
    };
    if (formFields.publicationName !== "" && formFields.publicationName) {
      getLangsFromPub();
    }
  }, [formFields.publicationName]);

  useEffect(() => {
    const getLangsFromPub = async () => {
      try {
        setCityDetails((prev) => ({ ...prev, loading: true }));

        const response = await getCityDetailsFromPub(
          formFields.publicationName,
        );
        setCityDetails((prev) => ({
          ...prev,
          details: {
            cityId: response?.cityId,
            cityName: response?.cityName,
          },
        }));
        setFormFields((pre) => ({
          ...pre,
          city: response?.cityId || "",
        }));
      } catch (error) {
        console.error(error.message);
      } finally {
        setCityDetails((prev) => ({ ...prev, loading: false }));
      }
    };
    if (formFields.publicationName !== "" && formFields.publicationName) {
      getLangsFromPub();
    }
  }, [formFields.publicationName]);

  const handleTagChange = (event, newValue) => {
    setFormFields((prev) => ({ ...prev, tags: newValue }));
    newValue.forEach((tag) => saveTag(tag, TAGS_KEY));
    setRecentTags(getRecentTags(TAGS_KEY));
  };

  const availableOptions = recentTags.filter(
    (tag) => !formFields.tags.includes(tag),
  );

  const onSubmit = async () => {
    if (
      buttonsPermission?.showHeadlineForPrint?.toUpperCase().startsWith("Y") &&
      !formFields.headline?.trim()
    ) {
      return toast("Please fill the required fields.");
    }
    if (
      !selectedImages.length ||
      !formFields.date ||
      !formFields.company ||
      !formFields.language ||
      !formFields.pageNumber ||
      !formFields.publicationName ||
      !formFields.city
    )
      return toast("Please fill the required fields.");
    try {
      setInsertLoading(true);
      const formData = new FormData();
      formData.append("headline", formFields.headline);
      formData.append("cityId", formFields.city);
      formData.append(
        "cityName",
        getObj(cityArray, formFields.city, "cityId")?.cityName,
      );
      formData.append("publicationId", formFields.publicationName);
      formData.append(
        "publicationName",
        getObj(publications, formFields.publicationName, "id")?.name,
      );
      formData.append("pageNumber", formFields.pageNumber);
      formData.append("defaultCompanyId", formFields.company);
      formData.append(
        "defaultCompanyName",
        getObj(companyArray, formFields.company, "companyId")?.companyName,
      );
      formData.append(
        "languageCode",
        getIdFromLanguage(languageArray, formFields.language),
      );
      formData.append("date", formatMediaDate(formFields.date, "print"));

      // append tags as multiple values
      formFields.tags.forEach((tag) => {
        formData.append("tags", tag);
      });

      // append images one by one
      selectedImages.forEach((imgObj) => {
        formData.append("images", imgObj.file);
      });

      const res = await insertPrintAdhoc(formData);
      if (res.status) {
        toast.success(res.message);
        setSelectedImages([]);
      } else {
        toast(res.message);
      }
    } catch (err) {
      toast.error("something went wrong");
    } finally {
      setInsertLoading(false);
    }
  };

  const handleSwitchReverse = () => {
    setIsCityPubReversed((prev) => !prev);
    setFormFields((prev) => ({
      ...prev,
      city: "",
      publicationName: "",
    }));
    setCityDetails({ loading: false, details: { cityId: "", cityName: "" } });
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={onClose}
      title={"Add New Print Article"}
      showCloseIcon
      size="xl"
      height={"95vh"}
      extraHeaderContent={
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={1}
        >
          <Button
            size="small"
            variant="contained"
            onClick={onSubmit}
            startIcon={
              insertLoading ? <CircularProgress size={"1em"} /> : <AddIcon />
            }
            disabled={insertLoading}
          >
            Add Article
          </Button>

          <FormControlLabel
            control={
              <Checkbox
                checked={isShowIfAvailable}
                onChange={(e) => setIsShowIfAvailable(e.target.checked)}
              />
            }
            label="Show if available"
          />
        </Stack>
      }
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.75,
          p: 1,
          backdropFilter: "blur(10px)",
          borderRadius: "12px",
          border: "1px solid rgba(0, 0, 0, 0.08)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
        }}
        component={Paper}
        elevation={0}
      >
        {/* Form Content */}
        <Grid container spacing={0.75} alignItems="flex-start">
          {/* Headline */}
          <Grid item xs={12} md={6}>
            <TextField
              label="Headline"
              name="headline"
              value={formFields.headline}
              onChange={(e) =>
                setFormFields((prev) => ({ ...prev, headline: e.target.value }))
              }
              fullWidth
              size="small"
              required={
                buttonsPermission &&
                buttonsPermission?.showHeadlineForPrint === "Yes"
              }
            />
          </Grid>

          {/* Publication Date */}
          <Grid item xs={12} md={6}>
            <BaseDatePicker
              label={"Publication Date"}
              fullWidth
              required
              showTime={false}
              InputLabelProps={{ shrink: true }}
              value={formFields.date}
              onChange={(date) => setFormFields((prev) => ({ ...prev, date }))}
            />
          </Grid>

          {/* Tags */}
          <Grid item xs={12} md={6}>
            <Autocomplete
              multiple
              freeSolo
              options={availableOptions}
              value={formFields.tags}
              onChange={handleTagChange}
              size="small"
              fullWidth
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant="outlined"
                    label={option}
                    {...getTagProps({ index })}
                    key={index}
                    sx={(theme) => ({
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      borderColor: "primary.main",
                      color: "primary.main",
                      fontWeight: 500,
                      "&:hover": {
                        backgroundColor: alpha(theme.palette.primary.main, 0.2),
                      },
                    })}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="outlined"
                  label="Tags"
                  placeholder="Add tags and press Enter"
                  size="small"
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px" } }}
                />
              )}
            />
          </Grid>

          {/* City + Swap button side by side */}
          <Grid item xs={12} md={6}>
            <Box sx={{ display: "flex", gap: 1 }}>
              {isCitPubReversed ? (
                <LoadingTextField
                  loading={cityDetails.loading}
                  value={cityDetails?.details?.cityName}
                  fullWidth
                />
              ) : (
                <CustomSingleSelect
                  keyId="cityId"
                  keyName="cityName"
                  options={cityArray}
                  title="City"
                  isRequired
                  dropdownToggleWidth="100%"
                  dropdownWidth={350}
                  selectedItem={formFields.city}
                  setSelectedItem={(value) =>
                    setFormFields((prev) => ({ ...prev, city: value }))
                  }
                  height={36}
                />
              )}

              {/* Swap button directly next to City */}
              <IconButton
                size="small"
                color="primary"
                onClick={handleSwitchReverse}
                sx={{ alignSelf: "center" }}
              >
                <SwapVertIcon />
              </IconButton>
            </Box>
          </Grid>

          {/* Publication below as a separate Grid row */}
          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              keyId={isCitPubReversed ? "publicationId" : "id"}
              keyName={isCitPubReversed ? "publicationName" : "name"}
              options={isCitPubReversed ? userWisePubData : publications}
              title="Publication"
              isRequired
              dropdownToggleWidth="100%"
              dropdownWidth={350}
              selectedItem={formFields.publicationName}
              setSelectedItem={(value) =>
                setFormFields((prev) => ({ ...prev, publicationName: value }))
              }
              height={36}
            />
          </Grid>

          {/* Page Number */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              label="Page Number"
              type="number"
              required
              value={formFields.pageNumber}
              onChange={(e) =>
                setFormFields((prev) => ({
                  ...prev,
                  pageNumber: e.target.value,
                }))
              }
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px" } }}
              fullWidth
            />
          </Grid>

          {/* Company */}
          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              keyId="companyId"
              keyName="companyName"
              options={companyArray}
              title="Company"
              isRequired
              dropdownToggleWidth={"100%"}
              dropdownWidth={500}
              selectedItem={formFields.company}
              setSelectedItem={(value) =>
                setFormFields((prev) => ({ ...prev, company: value }))
              }
              height={36}
            />
          </Grid>

          {/* Language */}
          <Grid item xs={12} md={6}>
            <TextField
              size="small"
              fullWidth
              label="Language"
              required
              InputProps={{
                readOnly: true,
                endAdornment: () => (
                  <>{langLoading && <CircularProgress size={"1em"} />}</>
                ),
              }}
              value={formFields.language}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "6px" } }}
            />
          </Grid>
        </Grid>

        <Box>
          {articleDisplay?.length > 0 && (
            <ImageCarousel
              images={articleDisplay}
              handleRemove={() => {}}
              type="display"
            />
          )}
        </Box>
        {/* Image Upload Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            p: 1,
            borderRadius: "8px",
            border: "1px solid rgba(0, 0, 0, 0.06)",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: "primary.main",
              fontSize: "0.85rem",
              mb: 0.25,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            📸 Article Images
          </Typography>

          <ImageUploadPreview
            images={selectedImages}
            setImages={setSelectedImages}
          />
        </Box>
        {/* Submit Button */}
      </Box>
    </BaseSlideModal>
  );
};

AddNewPrintArticle.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
};

export default AddNewPrintArticle;
