import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";
import CustomTextField from "../../../@core/CutsomTextField";
import CustomSingleSelect from "../../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import { addPrintSlice } from "../actions/addPrintSlice";
import { editionTypes, pubTypesAll } from "../../../constants/dataArray";
import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";
import TagInput from "../TagInput";

const PrintViewModal = ({
  open,
  setOpen,
  companiesArray = [],
  languageArray,
  subjectArray,
  variant,
  sliceData,
  setFetchAfterSave,
}) => {
  const [text, setText] = useState("");
  const [sourceCompany, setSourceCompany] = useState("");
  const [destinationCompany, setDestinationCompany] = useState("");
  const [languages, setLanguages] = useState([]);
  const [softIgnoredKeywords, setSoftIgnoredKeywords] = useState([]);
  const [hardIgnoredKeywords, setHardIgnoredKeywords] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [pubType, setPubType] = useState([]);
  const [editionType, setEditionType] = useState([]);

  // add updated
  const [addUpdateLoading, setAddUpdateLoading] = useState(false);

  // text fields
  const [fieldValues, setFieldValues] = useState({
    articleMinChar: "",
    minimumCirculation: "",
    booleanQuery: "",
  });

  // * checkboxes
  const [checkFields, setCheckFields] = useState({
    headlineTagged: false,
    summaryTagged: false,
  });

  // * show default values if variant is edit
  useEffect(() => {
    if (variant === "edit") {
      setText(sliceData?.captionName);
      setSourceCompany(sliceData?.sourceCompanyId);
      setDestinationCompany(sliceData?.destCompanyId);
      setFieldValues({
        articleMinChar: sliceData?.articleMinChar,
        minimumCirculation: sliceData?.minCirculation,
        booleanQuery: sliceData?.booleanQuery,
      });
      setCheckFields({
        headlineTagged: sliceData?.isHeadlineTagged,
        summaryTagged: sliceData?.isSummaryTagged,
      });
      const publicationsTypesLocal =
        sliceData?.publicationTypes?.length &&
        sliceData.publicationTypes?.map((p) => p.id);
      setPubType(publicationsTypesLocal || []);
      const editionTypesLocal =
        (sliceData?.editionTypes?.length &&
          sliceData.editionTypes?.map((p) => p.id)) ||
        [];
      setEditionType(editionTypesLocal);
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
    }
  }, [variant, sliceData]);

  const TEXT_FIELDS = [
    { label: "Article min character", name: "articleMinChar" },
    { label: "Minimum circulation", name: "minimumCirculation" },
    { label: "Boolean query", name: "booleanQuery" },
  ];

  const CHECKBOX_FIELDS = [
    { label: "Headline tagged", name: "headlineTagged" },
    { label: "Summary tagged", name: "summaryTagged" },
  ];

  const PUB_TYPES_ALL = pubTypesAll.map((pub) => ({ id: pub, name: pub }));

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
  const handleClose = () => setOpen(false);

  //   get full company using id
  const fullCompany = (id) => {
    return companiesArray.find((c) => c.companyId === id);
  };
  //   get full company using id
  const fullList = (array, ids) => {
    if (!Array.isArray(ids)) {
      console.warn("Expected ids to be an array, got", typeof ids);
      return []; // or handle accordingly
    }
    return array.filter((pub) => ids.includes(pub.id));
  };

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
      mediaType: "print",
      captionName: text,
      articleMinChar: Number(fieldValues.articleMinChar),
      minCirculation: Number(fieldValues.minimumCirculation),
      booleanQuery: fieldValues.booleanQuery,
      isHeadlineTagged: checkFields.headlineTagged,
      isSummaryTagged: checkFields.summaryTagged,
      editionTypes: fullList(editionTypes, editionType) || [],
      publicationTypes: fullList(PUB_TYPES_ALL, pubType) || [],
      reportingSubjects: charList,
      ignoreKeywords: hardIgnoredKeywords,
      softIgnoredKeywords: softIgnoredKeywords,
      languages: fullLanguageList,
    };
    const response = await addPrintSlice(requestData);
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
      if (fieldValues.minimumCirculation !== sliceData?.minCirculation)
        updatedFields.minCirculation = Number(fieldValues.minimumCirculation);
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
      const pubIds = getIds(sliceData?.publicationTypes || []);
      if (!areEqual(pubType, pubIds)) {
        updatedFields.publicationTypes = fullList(PUB_TYPES_ALL, pubType);
      }

      const editionIds = getIds(sliceData?.editionTypes || []);
      if (!areEqual(editionType, editionIds)) {
        updatedFields.editionTypes = fullList(editionTypes, editionType);
      }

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

      const response = await axiosInstance.post(
        `/updateSinglePrintSlice`,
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

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
      <DialogTitle fontSize={"1em"}>
        Print Slicing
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
        {" "}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              placeholder={"Caption name"}
              value={text}
              setValue={setText}
              isMediumSize
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <CustomMultiSelect
              keyId="id"
              keyName="name"
              options={editionTypes || []}
              title="Edition type"
              setSelectedItems={setEditionType}
              selectedItems={editionType}
              dropdownToggleWidth={"100%"}
              dropdownWidth={"100%"}
              height={35}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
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

          <Grid item xs={12} sm={6}>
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

          <Grid item xs={12} sm={6}>
            <CustomMultiSelect
              keyId="id"
              keyName="name"
              options={PUB_TYPES_ALL || []}
              title="Publication type"
              setSelectedItems={setPubType}
              selectedItems={pubType}
              dropdownToggleWidth={"100%"}
              dropdownWidth={"100%"}
              height={35}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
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

          <Grid item xs={12} sm={6}>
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

          {TEXT_FIELDS.map(({ label, name }) => (
            <Grid item xs={12} sm={6} key={name}>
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
                sx={{ mr: 2 }}
              />
            ))}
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

PrintViewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  companiesArray: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.string.isRequired,
      companyName: PropTypes.string.isRequired,
    })
  ).isRequired,
  languageArray: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  subjectArray: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  variant: PropTypes.oneOf(["add", "edit"]).isRequired,
  sliceData: PropTypes.shape({
    slicingId: PropTypes.string,
    captionName: PropTypes.string,
    sourceCompanyId: PropTypes.string,
    destCompanyId: PropTypes.string,
    articleMinChar: PropTypes.number,
    minCirculation: PropTypes.number,
    booleanQuery: PropTypes.string,
    isHeadlineTagged: PropTypes.bool,
    isSummaryTagged: PropTypes.bool,
    publicationTypes: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string,
      })
    ),
    editionTypes: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string,
      })
    ),
    languages: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.number.isRequired,
        name: PropTypes.string,
      })
    ),
    reportingSubjects: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string,
      })
    ),
    ignoreKeywords: PropTypes.arrayOf(
      PropTypes.shape({
        keyword: PropTypes.string.isRequired,
      })
    ),
    softIgnoreKeywords: PropTypes.arrayOf(
      PropTypes.shape({
        keyword: PropTypes.string.isRequired,
      })
    ),
  }),
  setFetchAfterSave: PropTypes.func.isRequired,
};
export default PrintViewModal;
