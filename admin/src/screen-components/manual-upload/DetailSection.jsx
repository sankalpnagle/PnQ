import { Box, TextField, CircularProgress, Button, Grid } from "@mui/material";

import { useCallback, useEffect, useMemo, useState } from "react";

// ** third party imports
import { format } from "date-fns";
import PropTypes from "prop-types";
import toast from "react-hot-toast";

// * constants
import axiosInstance from "../../../axiosConfig";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import useStore from "../../store/store";
import { debounce } from "lodash";

const FIELDS = [
  { name: "title", label: "Title", multiline: false, required: true },
  { name: "content", label: "Content", multiline: true, required: true },
  { name: "summary", label: "Summary", multiline: true, required: true },
  { name: "imageURL", label: "Image URL", multiline: false, required: false },
  {
    name: "searchURL",
    label: "Search URL",
    multiline: false,
    required: false,
  },
];

// form fields
const FORM_FIELDS = {
  title: "",
  content: "",
  summary: "",
  imageURL: "",
  searchURL: "",
  articleURL: "",
  publication: "",
};

const Details = ({
  articleURl,
  setArticleURL,
  setIsArticleSaved,
  errorList,
  articleNumber,
  setArticleNumber,
}) => {
  const [selectedRow, setSelectedRow] = useState(errorList[articleNumber]);

  useEffect(() => {
    setSelectedRow(errorList.length > 0 ? errorList[articleNumber] : null);
  }, [articleNumber, errorList]);

  useEffect(() => {
    if (selectedRow) {
      setArticleURL(selectedRow?.link || "");
    }
  }, [selectedRow, setArticleURL, articleNumber]);

  const [formFields, setFormFields] = useState({
    ...FORM_FIELDS,
  });
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd HH:mm:ss"));
  const [company, setCompany] = useState("");
  const [language, setLanguage] = useState("");

  // loading state
  const [loading, setLoading] = useState({
    saveLoading: false,
    pasteLoading: false,
  });
  const [helperText, setHelperText] = useState("");

  const {
    fetchAllCompanyData,
    allCompanyData: companyArray,
    fetchLanguageData,
    languageData: languages,
  } = useStore();

  useEffect(() => {
    fetchAllCompanyData();
  }, [fetchAllCompanyData]);

  useEffect(() => {
    fetchLanguageData();
  }, [fetchLanguageData]);

  const handleOnPasteOrChange = useCallback(
    async (value) => {
      const text = value;

      try {
        setLoading((prev) => ({ ...prev, pasteLoading: true }));
        const response = await axiosInstance.get(
          `/getPublicationFromUrl?url=${text}`
        );
        if (response.data.responseData.statusCode === 1) {
          if (response.data.responseData.data) {
            const localPublication = response.data.responseData.data;
            setHelperText("");
            setFormFields((prev) => ({
              ...prev,
              publication: localPublication,
            }));
          } else {
            setHelperText("Publication Not found");
          }
        }
      } catch (error) {
        toast.error("Something went wrong.");
      } finally {
        setLoading((prev) => ({ ...prev, pasteLoading: false }));
      }
    },
    [setHelperText]
  );

  // setting up date
  useEffect(() => {
    if (selectedRow) {
      setDate(format(new Date(selectedRow?.feedDate), "yyyy-MM-dd'T'HH:mm:ss"));
      setFormFields({
        ...FORM_FIELDS,
        articleURL: selectedRow?.link || "",
      });
    }
  }, [selectedRow, articleNumber]);

  // setting up article URL
  useEffect(() => {
    if (selectedRow) {
      const newURL = selectedRow?.link || "";
      setFormFields((prev) => ({
        ...prev,
        articleURL: newURL,
      }));
      handleOnPasteOrChange(newURL); // non-debounced call
    }
  }, [selectedRow]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!company || !language) {
      toast.error("You might be missing some required fields");
    }
    try {
      setLoading((prev) => ({ ...prev, saveLoading: true }));
      const requestData = {
        url: formFields.articleURL,
        searchURl: formFields.searchURL,
        companyId: company,
        articleDateTime: date,
        publication: formFields.publication,
        title: formFields.title,
        summary: formFields.summary,
        content: formFields.content,
        image: formFields.imageURL,
        language: language,
        otherLink: 0,
      };
      const response = await axiosInstance.post(
        `/addSocialFeedManual`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success("Article inserted successfully");
        setFormFields({
          ...FORM_FIELDS,
        });
        setIsArticleSaved((prev) => !prev);
        if (articleNumber < errorList.length - 1) {
          setArticleNumber(articleNumber + 1);
          setSelectedRow(errorList[articleNumber + 1]);
        } else {
          setArticleNumber(0);
          setSelectedRow(null);
        }
      } else {
        toast(response.data.processStatus.message.errors[0]?.Error);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading((prev) => ({ ...prev, saveLoading: false }));
    }
  };

  const debouncedHandleChange = useMemo(
    () =>
      debounce((text) => {
        handleOnPasteOrChange(text);
      }, 500),
    [handleOnPasteOrChange]
  );

  return (
    <Box sx={{ display: "flex", gap: 1, p: 1 }} mt={0.5}>
      <form onSubmit={handleSubmit}>
        <Grid
          container
          spacing={1}
          border="1px solid #ccc"
          p={0.5}
          borderRadius={"4px"}
        >
          {FIELDS.map((field) => (
            <Grid item xs={12} key={field.name}>
              <TextField
                InputProps={{
                  style: { fontSize: "0.9em" },
                  readOnly: field.name === "searchURL",
                }}
                label={field.label}
                size="small"
                fullWidth
                rows={3}
                required={field.required}
                multiline={field.multiline}
                value={formFields[field.name]}
                onChange={(e) => {
                  setFormFields((prev) => ({
                    ...prev,
                    [field.name]: e.target.value,
                  }));
                }}
              />
            </Grid>
          ))}

          <Grid container item spacing={2} xs={12} sm={12}>
            <Grid item xs={12}>
              <TextField
                InputProps={{
                  style: { fontSize: "0.9em" },
                  endAdornment: loading.pasteLoading && (
                    <CircularProgress size={20} />
                  ),
                }}
                label="Article URL"
                size="small"
                fullWidth
                required
                value={formFields.articleURL}
                onChange={(e) => {
                  setFormFields((prev) => ({
                    ...prev,
                    articleURL: e.target.value,
                  }));
                  debouncedHandleChange(e.target.value);
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                InputProps={{ style: { fontSize: "0.9em" } }}
                label="Publication"
                size="small"
                fullWidth
                required
                value={formFields.publication}
                onChange={(e) =>
                  setFormFields((prev) => ({
                    ...prev,
                    publication: e.target.value,
                  }))
                }
                error={helperText}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                InputProps={{ style: { fontSize: "0.9em" } }}
                InputLabelProps={{ shrink: true }}
                required
                size="small"
                label="Date"
                type="datetime-local"
                fullWidth
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomSingleSelect
                dropdownToggleWidth={"100%"}
                dropdownWidth={350}
                keyId="companyId"
                keyName="companyName"
                options={companyArray || []}
                title="Company"
                height={35}
                selectedItem={company}
                setSelectedItem={setCompany}
                isRequired
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomSingleSelect
                dropdownToggleWidth={"100%"}
                dropdownWidth={300}
                keyId="id"
                keyName="name"
                options={languages || []}
                title="Language"
                height={35}
                selectedItem={language}
                setSelectedItem={setLanguage}
                isRequired
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                size="small"
                variant="contained"
                type="submit"
                fullWidth
                disabled={loading.saveLoading}
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                {loading.saveLoading && <CircularProgress size={"1em"} />}
                Submit
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

Details.propTypes = {
  selectedRow: PropTypes.shape({
    searchLink: PropTypes.string,
    articleLink: PropTypes.string,
    publicationName: PropTypes.string,
    feedDate: PropTypes.string,
  }),
  type: PropTypes.number.isRequired,
  setIsArticleSaved: PropTypes.func.isRequired,
  errorList: PropTypes.array.isRequired,
  articleNumber: PropTypes.number.isRequired,
  setArticleNumber: PropTypes.func.isRequired,
  setLink: PropTypes.func.isRequired,
  articleURl: PropTypes.string,
  setArticleURL: PropTypes.func,
};
export default Details;
