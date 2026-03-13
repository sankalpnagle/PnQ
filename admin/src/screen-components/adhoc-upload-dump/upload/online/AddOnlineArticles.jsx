import PropTypes from "prop-types";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import BaseDatePicker from "../../../../@core/MUI-Core/BaseDatePicker";
import CustomSingleSelect from "../../../../@core/CustomSingleSelect2";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getRecentTags, saveTag } from "../utils";
import { debounce } from "lodash";
import toast from "react-hot-toast";
import { getPublicationFromUrl } from "../../../../api/manualUpload/other";
import { isValidLink } from "../../../../utils/isValidLink";
import useDropdowns from "../../../../hooks/useDropdowns";
import AddedOnlineArticlesTable from "./AddedOnlineArticles";

const PaperWrapper = ({ children }) => (
  <Paper variant="outlined">{children}</Paper>
);
PaperWrapper.propTypes = {
  children: PropTypes.node.isRequired,
};

const TAGS_KEY = "recent_tags";

const AddOnlineArticles = ({ open, setOpen, setTableRows }) => {
  const { languageArray, companyArray } = useDropdowns();
  const [showLinkPreview, setShowLinkPreview] = useState(true);
  const [tags, setTags] = useState([]);
  const [recentTags, setRecentTags] = useState([]);
  const [formFields, setFormFields] = useState({
    headline: "",
    content: "",
    summary: "",
    link: "",
    publication: "",
    company: "",
    language: "en",
    date: "",
  });
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [helperText, setHelperText] = useState("");

  const handleClose = () => setOpen(false);
  useEffect(() => {
    setRecentTags(getRecentTags());
  }, []);

  const handleTagChange = (event, newValue) => {
    setTags(newValue);
    newValue.forEach((tag) => saveTag(tag, TAGS_KEY));
    setRecentTags(getRecentTags());
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormFields((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const availableOptions = recentTags.filter(
    (tag) => !formFields.tags.includes(tag)
  );

  const handleOnPasteOrChange = useCallback(
    async (value) => {
      if (value && !isValidLink(value)) {
        setFormFields((prev) => ({ ...prev, publication: "" }));
        setHelperText("Please enter a valid URL");
        return;
      }
      try {
        setLoading((prev) => ({ ...prev, pasteLoading: true }));
        const response = await getPublicationFromUrl(value);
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

  const debouncedHandleChange = useMemo(
    () =>
      debounce((text) => {
        handleOnPasteOrChange(text);
      }, 500),
    [handleOnPasteOrChange]
  );

  const handleAddArticles = () => {
    // Validate required fields
    if (
      !formFields.headline.trim() ||
      !formFields.link.trim() ||
      !formFields.publication.trim() ||
      !formFields.company ||
      !formFields.language.trim() ||
      !formFields.date
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const data = {
      id: Date.now() + Math.random(),
      headline: formFields.headline,
      content: formFields.content,
      summary: formFields.summary,
      link: formFields.link,
      tags,
      publication: formFields.publication,
      companyId: formFields.company,
      languageCode: formFields.language,
      date: formFields.date,
      status: "Ready To Check",
    };

    setArticles((prev) => [...prev, data]);

    setFormFields((prev) => ({
      ...prev,
      headline: "",
      content: "",
      summary: "",
      link: "",
      publication: "",
      company: "",
    }));
  };

  const addDataToTable = () => {
    setTableRows((prev) => {
      const uniqueArticles = articles.filter(
        (newArticle) => !prev.some((row) => row.link === newArticle.link)
      );
      return [...prev, ...uniqueArticles];
    });
    setArticles([]);
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      showCloseIcon
      title={"Add Online Articles."}
      height={"80vh"}
      size="xl"
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: showLinkPreview ? "space-between" : "center",
          gap: 1,
          p: 0.5,
        }}
      >
        {/* Form Section */}
        <Box
          component="form"
          sx={{
            width: "50%",
            display: "flex",
            flexDirection: "column",
            gap: 1,
            borderRadius: 2,
            boxShadow: 3,
            border: "1px solid #ccc",
            p: 1,
          }}
        >
          {/* Headline */}
          <TextField
            label="Headline"
            name="headline"
            value={formFields.headline}
            onChange={handleChange}
            fullWidth
            size="small"
            required
          />

          {/* content */}
          <TextField
            label="Content"
            name="content"
            value={formFields.content}
            onChange={handleChange}
            multiline
            rows={2}
            fullWidth
          />

          {/* Summary */}
          <TextField
            label="Summary"
            name="summary"
            value={formFields.summary}
            onChange={handleChange}
            multiline
            rows={2}
            fullWidth
          />

          {/* Tags */}
          <Autocomplete
            multiple
            freeSolo
            options={availableOptions}
            value={tags}
            onChange={handleTagChange}
            size="small"
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  variant="outlined"
                  label={option}
                  {...getTagProps({ index })}
                  key={index}
                />
              ))
            }
            renderInput={(params) => (
              <TextField
                {...params}
                variant="outlined"
                label="Tags"
                placeholder="Add Tag and Enter"
                size="small"
              />
            )}
          />

          {/* Link */}
          <TextField
            label="Link"
            name="link"
            value={formFields.link}
            onChange={(e) => {
              handleChange(e);
              debouncedHandleChange(e.target.value);
            }}
            fullWidth
            size="small"
            required
            InputProps={{
              style: { fontSize: "0.9em" },
              endAdornment: loading.pasteLoading && (
                <CircularProgress size={20} />
              ),
            }}
            error={!isValidLink(formFields.link)}
            helperText={
              !isValidLink(formFields.link)
                ? "Please enter a valid URL (must start with http:// or https://)"
                : ""
            }
          />

          <TextField
            InputProps={{ style: { fontSize: "0.9em" }, readOnly: true }}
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

          {/* Company */}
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
            height={35}
          />

          <CustomSingleSelect
            keyId="id"
            keyName="name"
            options={languageArray}
            title="Language"
            isRequired
            dropdownToggleWidth={"100%"}
            dropdownWidth={500}
            selectedItem={formFields.language}
            setSelectedItem={(value) =>
              setFormFields((prev) => ({ ...prev, language: value }))
            }
            height={35}
          />

          {/* Date */}
          <BaseDatePicker
            label="Date"
            name="date"
            value={formFields.date}
            showTime={false}
            InputLabelProps={{ shrink: true }}
            onChange={(value) =>
              setFormFields((prev) => ({ ...prev, date: value }))
            }
            required
          />
          <Stack direction="row" spacing={1} alignItems="center">
            <Button variant="contained" onClick={handleAddArticles} fullWidth>
              Add
            </Button>
          </Stack>
        </Box>

        {/* Link Preview Section */}
        {showLinkPreview && (
          <Paper
            sx={{
              flex: 1,
              height: "64vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
            variant="outlined"
          >
            {formFields.link ? (
              isValidLink(formFields.link) ? (
                <iframe
                  src={formFields.link}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Link is invalid or could not be loaded.
                </Typography>
              )
            ) : (
              <Typography variant="body2" color="text.secondary">
                No link provided.
              </Typography>
            )}
          </Paper>
        )}
      </Box>
      <AddedOnlineArticlesTable articles={articles} setArticles={setArticles} />
      {/* actions */}
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="flex-end"
        sx={{ mt: 2 }}
      >
        <Button size="small" variant="outlined" onClick={handleClose}>
          Close
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={addDataToTable}
          disabled={!articles.length}
        >
          Add Data To Table
        </Button>
      </Stack>
    </BaseSlideModal>
  );
};

AddOnlineArticles.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  setTableRows: PropTypes.func.isRequired,
};
export default AddOnlineArticles;
