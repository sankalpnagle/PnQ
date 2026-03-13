import PropTypes from "prop-types";
import { Clear, Download } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import CustomSingleSelect from "../../../@core/CustomSingleSelect2";
import CustomTextField from "../../../@core/CutsomTextField";
import { useEffect, useRef, useState } from "react";
import * as XLSX from "xlsx";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import { addOnlineSlice } from "../actions/addOnlineSlice";
import axiosInstance from "../../../../axiosConfig";
import toast from "react-hot-toast";
import TagInput from "../TagInput";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const OnlineViewModal = ({
  open,
  setOpen,
  companiesArray = [],
  languageArray,
  subjectArray,
  variant,
  sliceData,
  setFetchAfterSave,
}) => {
  const inputRef = useRef();
  const [text, setText] = useState("");
  const [sourceCompany, setSourceCompany] = useState("");
  const [destinationCompany, setDestinationCompany] = useState("");
  const [languages, setLanguages] = useState([]);
  const [softIgnoredKeywords, setSoftIgnoredKeywords] = useState([]);
  const [hardIgnoredKeywords, setHardIgnoredKeywords] = useState([]);
  const [subjects, setSubjects] = useState([]);

  //   add edit loading
  const [addUpdateLoading, setAddUpdateLoading] = useState(false);
  // visual data
  const [publicationVisuals, setPublicationVisuals] = useState([]);

  // * checkboxes
  const [checkFields, setCheckFields] = useState({
    headlineTagged: false,
    articleTagged: false,
  });
  const [fieldValues, setFieldValues] = useState({
    articleMinChar: "",
    minimumReach: "",
    booleanQuery: "",
  });

  const TEXT_FIELDS = [
    { label: "Article min character", name: "articleMinChar" },
    { label: "Minimum reach", name: "minimumReach" },
    { label: "Boolean query", name: "booleanQuery" },
  ];

  const CHECKBOX_FIELDS = [
    { label: "Headline tagged", name: "headlineTagged" },
    { label: "Summary tagged", name: "summaryTagged" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFieldValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setCheckFields((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/slicingOnline.xlsx";
    link.download = "slicingOnline.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: "array" });

    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    const publicationsFromFile = jsonData
      .map((row) => row["Publication Name"])
      .filter(Boolean);

    // Merge with existing ones and keep only unique
    setPublicationVisuals((prev) => {
      const merged = [...prev, ...publicationsFromFile];
      const unique = Array.from(new Set(merged));
      return unique;
    });
  };

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    setPublicationVisuals([]);
  };

  const handleRemovePublication = (indexToRemove) => {
    setPublicationVisuals((prev) =>
      prev.filter((_, index) => index !== indexToRemove)
    );
  };

  //   get full company using id
  const fullCompany = (id) => {
    return companiesArray.find((c) => c.companyId === id);
  };
  //   get full company using id
  const fullList = (array, ids) => {
    return array.filter((pub) => ids.includes(pub.id));
  };

  // * show default values if variant is edit
  useEffect(() => {
    if (variant === "edit") {
      setText(sliceData?.captionName);
      setSourceCompany(sliceData?.sourceCompanyId);
      setDestinationCompany(sliceData?.destCompanyId);
      setFieldValues({
        articleMinChar: sliceData?.articleMinChar,
        minimumReach: sliceData?.minReach,
        booleanQuery: sliceData?.booleanQuery,
      });
      setCheckFields({
        headlineTagged: sliceData?.isHeadlineTagged,
        summaryTagged: sliceData?.isSummaryTagged,
      });
      const reportingSubjectLocal =
        (sliceData?.reportingSubjects?.length &&
          sliceData.reportingSubjects?.map((p) => Number(p.id))) ||
        [];
      setSubjects(reportingSubjectLocal);
      const languagesLocal =
        (sliceData?.languages?.length &&
          sliceData.languages?.map((p) => p.id)) ||
        [];
      setLanguages(languagesLocal);
      const softIgnoredKeywordsList =
        (sliceData?.softIgnoreKeywords?.length &&
          sliceData.softIgnoreKeywords?.map((p) => p.keyword)) ||
        [];
      setSoftIgnoredKeywords(softIgnoredKeywordsList);
      const hardIgnoredKeywordsList =
        (sliceData?.ignoreKeywords?.length &&
          sliceData.ignoreKeywords?.map((p) => p.keyword)) ||
        [];
      setHardIgnoredKeywords(hardIgnoredKeywordsList);
      const publicationsList =
        (sliceData?.publications?.length &&
          sliceData.publications?.map((p) => p.publicationName)) ||
        [];
      setPublicationVisuals(publicationsList);
    }
  }, [variant, sliceData]);

  const handleInsert = async () => {
    const destCompany = fullCompany(destinationCompany);
    const sourceFullCompany = fullCompany(sourceCompany);
    const fullSubjectList = fullList(subjectArray, subjects);
    const charList = fullSubjectList.map((i) => ({
      id: String(i.id),
      name: i.name,
    }));
    const fullLanguageList = fullList(languageArray, languages);

    const requestData = {
      isActive: "Y",
      destCompanyName: destCompany.companyName,
      destCompanyId: destCompany.companyId,
      sourceCompanyId: sourceFullCompany.companyId,
      sourceCompanyName: sourceFullCompany.companyName,
      mediaType: "online",
      captionName: text,
      articleMinChar: Number(fieldValues.articleMinChar),
      minReach: Number(fieldValues.minimumReach),
      booleanQuery: fieldValues.booleanQuery,
      isHeadlineTagged: checkFields.headlineTagged,
      isSummaryTagged: checkFields.summaryTagged,
      reportingSubjects: charList,
      ignoreKeywords: hardIgnoredKeywords,
      softIgnoredKeywords: softIgnoredKeywords,
      languages: fullLanguageList,
      publications: publicationVisuals.map((i) => ({ publicationName: i })),
    };
    const response = await addOnlineSlice(requestData, setAddUpdateLoading);
    if (response.processStatus.statusCode === 1) {
      toast.success(response.processStatus.message);
      setFetchAfterSave(true);
      setOpen(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setAddUpdateLoading(true);

      const updatedFields = {
        slicingId: sliceData?.slicingId,
      };

      if (text !== sliceData?.captionName) updatedFields.captionName = text;
      if (sourceCompany !== sliceData?.sourceCompanyId)
        updatedFields.sourceCompanyId = sourceCompany;
      if (destinationCompany !== sliceData?.destCompanyId)
        updatedFields.destCompanyId = destinationCompany;

      if (fieldValues.articleMinChar !== sliceData?.articleMinChar)
        updatedFields.articleMinChar = Number(fieldValues.articleMinChar);
      if (fieldValues.minimumReach !== sliceData?.minReach)
        updatedFields.minReach = Number(fieldValues.minimumReach);
      if (fieldValues.booleanQuery !== sliceData?.booleanQuery)
        updatedFields.booleanQuery = fieldValues.booleanQuery;

      if (checkFields.headlineTagged !== sliceData?.isHeadlineTagged)
        updatedFields.isHeadlineTagged = checkFields.headlineTagged;
      if (checkFields.summaryTagged !== sliceData?.isSummaryTagged)
        updatedFields.isSummaryTagged = checkFields.summaryTagged;

      const getIds = (arr) => arr?.map((item) => item?.id);
      const areEqual = (a, b) =>
        Array.isArray(a) &&
        Array.isArray(b) &&
        a.length === b.length &&
        a.every((v) => b.includes(v));

      const langIds = getIds(sliceData?.languages || []);
      if (!areEqual(languages, langIds)) {
        updatedFields.languages = fullList(languageArray, languages);
      }

      const subjectIds = sliceData?.reportingSubjects?.map((s) => Number(s.id));
      if (!areEqual(subjects, subjectIds)) {
        const fullSubjectList = fullList(subjectArray, subjects);
        updatedFields.reportingSubjects = fullSubjectList.map((i) => ({
          id: String(i.id),
          name: i.name,
        }));
      }

      const oldPublicationNames =
        sliceData?.publications?.map((p) => p.publicationName) || [];

      if (!areEqual(publicationVisuals, oldPublicationNames)) {
        updatedFields.publications = publicationVisuals.map((i) => ({
          publicationName: i,
        }));
      }

      const hardIgnore = sliceData?.ignoreKeywords?.map((k) => k.keyword) || [];
      if (!areEqual(hardIgnoredKeywords, hardIgnore)) {
        updatedFields.ignoreKeywords = hardIgnoredKeywords?.map((k) => ({
          keyword: k,
        }));
      }

      const softIgnore =
        sliceData?.softIgnoreKeywords?.map((k) => k.keyword) || [];
      if (!areEqual(softIgnoredKeywords, softIgnore)) {
        updatedFields.softIgnoreKeywords = softIgnoredKeywords?.map((k) => ({
          keyword: k,
        }));
      }

      if (Object.keys(updatedFields).length <= 1) {
        return toast("No data to save");
      }

      const response = await axiosInstance.post(
        `/updateSingleOnlineSlice`,
        updatedFields
      );

      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        handleClose();
        setFetchAfterSave(true);
      }
    } catch (error) {
      toast.error("Error while updating slice");
    } finally {
      setAddUpdateLoading(false);
    }
  };
  const handleClose = () => {
    setText("");
    setSourceCompany("");
    setDestinationCompany("");
    setLanguages([]);
    setSoftIgnoredKeywords([]);
    setHardIgnoredKeywords([]);
    setSubjects([]);
    setFieldValues({
      articleMinChar: "",
      minimumReach: "",
      booleanQuery: "",
    });
    setCheckFields({
      headlineTagged: false,
      summaryTagged: false,
    });
    setPublicationVisuals([]);
    setOpen(false);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle fontSize={"1em"}>
        Online Slicing
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{ position: "absolute", right: 8, top: 8 }}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2}>
          {/* Identity Text */}
          <Grid item xs={6}>
            <CustomTextField
              placeholder={"Caption name"}
              value={text}
              setValue={setText}
              isMediumSize
            />
          </Grid>

          {/* Language */}
          <Grid item xs={6}>
            <CustomMultiSelect
              keyId="id"
              keyName="name"
              options={languageArray || []}
              title="Language"
              setSelectedItems={setLanguages}
              selectedItems={languages}
              dropdownToggleWidth={"100%"}
              dropdownWidth={"100%"}
              height={35}
            />
          </Grid>

          {/* Source Company */}
          <Grid item xs={6}>
            <CustomSingleSelect
              dropdownToggleWidth={"100%"}
              dropdownWidth={300}
              keyId="companyId"
              keyName="companyName"
              options={companiesArray}
              setSelectedItem={setSourceCompany}
              selectedItem={sourceCompany}
              title="Source company"
              height={35}
              isRequired
            />
          </Grid>

          {/* Destination Company */}
          <Grid item xs={6}>
            <CustomSingleSelect
              dropdownToggleWidth={"100%"}
              dropdownWidth={300}
              keyId="companyId"
              keyName="companyName"
              options={companiesArray}
              setSelectedItem={setDestinationCompany}
              selectedItem={destinationCompany}
              title="Destination company"
              height={35}
              isRequired
            />
          </Grid>

          <Grid item xs={6}>
            <TagInput
              label="Soft ignored keyword"
              onChange={setSoftIgnoredKeywords}
              placeholder={"Add Keywords"}
              value={softIgnoredKeywords}
            />
          </Grid>
          <Grid item xs={6}>
            <TagInput
              label="Hard ignored keyword"
              onChange={setHardIgnoredKeywords}
              placeholder={"Add Keywords"}
              value={hardIgnoredKeywords}
            />
          </Grid>

          {/* Reporting Subject */}
          <Grid item xs={6}>
            <CustomMultiSelect
              keyId="id"
              keyName="name"
              options={subjectArray || []}
              title="Reporting Subject"
              setSelectedItems={setSubjects}
              selectedItems={subjects}
              dropdownToggleWidth={"100%"}
              dropdownWidth={"100%"}
              height={35}
            />
          </Grid>

          {/* Dynamic Text Fields */}
          {TEXT_FIELDS.map(({ label, name }) => (
            <Grid item xs={6} key={name}>
              <TextField
                size="small"
                label={label}
                name={name}
                fullWidth
                value={fieldValues[name]}
                onChange={handleChange}
              />
            </Grid>
          ))}

          {/* Checkboxes */}
          <Grid item xs={12}>
            {CHECKBOX_FIELDS.map(({ label, name }) => (
              <FormControlLabel
                key={name}
                control={
                  <Checkbox
                    name={name}
                    checked={checkFields[name]}
                    onChange={handleCheckboxChange}
                  />
                }
                label={label}
              />
            ))}
          </Grid>

          {/* Publications Upload */}
          <Grid item xs={12}>
            <TextField
              type="file"
              accept=".xlsx"
              label="Publications Upload"
              size="small"
              fullWidth
              onChange={handleFileChange}
              InputLabelProps={{ shrink: true }}
              inputRef={inputRef}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title="Clear file">
                      <IconButton onClick={handleClear} color="error">
                        <Clear fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download sample file">
                      <IconButton onClick={handleDownload} color="primary">
                        <Download fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12}>
            <Grid container spacing={2}>
              {publicationVisuals.map((publication, index) => (
                <Grid item xs={4} key={index}>
                  {" "}
                  <Paper
                    elevation={2}
                    sx={{
                      p: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      bgcolor: "background.paper",
                      borderRadius: 2,
                      transition: "background-color 0.3s ease",
                      "&:hover": {
                        backgroundColor: "primary.light",
                        color: BACKGROUND_COLORS.white,
                      },
                    }}
                  >
                    <Typography variant="body2" noWrap>
                      {publication}
                    </Typography>
                    <IconButton
                      onClick={() => handleRemovePublication(index)}
                      size="small"
                    >
                      <Clear fontSize="small" />
                    </IconButton>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} size="small" variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={variant === "edit" ? handleUpdate : handleInsert}
          size="small"
          variant="contained"
          startIcon={
            addUpdateLoading ? <CircularProgress size={"1em"} /> : <SaveIcon />
          }
          disabled={addUpdateLoading}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

OnlineViewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  companiesArray: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      companyName: PropTypes.string,
    })
  ),
  languageArray: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
    })
  ).isRequired,
  subjectArray: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
    })
  ).isRequired,
  variant: PropTypes.oneOf(["add", "edit"]).isRequired,
  sliceData: PropTypes.shape({
    slicingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    captionName: PropTypes.string,
    sourceCompanyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    destCompanyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    articleMinChar: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    minReach: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    booleanQuery: PropTypes.string,
    isHeadlineTagged: PropTypes.bool,
    isSummaryTagged: PropTypes.bool,
    reportingSubjects: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
      })
    ),
    ignoreKeywords: PropTypes.arrayOf(
      PropTypes.shape({
        keyword: PropTypes.string,
      })
    ),
    softIgnoreKeywords: PropTypes.arrayOf(
      PropTypes.shape({
        keyword: PropTypes.string,
      })
    ),
    languages: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
      })
    ),
    publications: PropTypes.arrayOf(
      PropTypes.shape({
        publicationName: PropTypes.string,
      })
    ),
  }),
  setFetchAfterSave: PropTypes.func.isRequired,
};
export default OnlineViewModal;
