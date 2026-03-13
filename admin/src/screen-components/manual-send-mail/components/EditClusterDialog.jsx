import { useEffect, useState } from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";
import CategoryIcon from "@mui/icons-material/Category";
import SaveIcon from "@mui/icons-material/Save";
import PropTypes from "prop-types";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";

const EditClusterDialog = ({
  open,
  type,
  initialData,
  onClose,
  onSubmit,
  saving,
  languageOptions,
  editionOptions,
  pubTypeOptions,
  pubCategoryOptions,
}) => {
  const [formState, setFormState] = useState({});

  useEffect(() => {
    if (!open) return;
    if (type === "division") {
      setFormState({
        division: initialData?.division || "",
        displayDivisionName: initialData?.displayDivisionName || "",
        sortOrder:
          initialData?.sortOrder === undefined ? "" : initialData?.sortOrder,
        showInNavigation: Boolean(initialData?.showInNavigation),
        showInMailer: Boolean(initialData?.showInMailer),
        onlineLanguages: initialData?.publicationInfo?.online?.language || [],
        printLanguages: initialData?.publicationInfo?.print?.language || [],
        editionTypes: initialData?.publicationInfo?.print?.editionType || [],
        pubTypes: initialData?.publicationInfo?.print?.pubType || [],
        pubCategories: initialData?.publicationInfo?.print?.pubCategory || [],
      });
    } else if (type === "subDivision") {
      setFormState({
        subDivision: initialData?.subDivision || "",
        description: initialData?.description || "",
        keywordsText: Array.isArray(initialData?.keywords)
          ? initialData.keywords.join(", ")
          : "",
        examplesText: Array.isArray(initialData?.examples)
          ? initialData.examples.join(", ")
          : "",
        displayNavigation: Boolean(initialData?.displayNavigation),
        id: initialData?.id,
      });
    } else {
      setFormState({});
    }
  }, [open, type, initialData]);

  const handleChange = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    if (type === "division") {
      const publicationInfo = {};
      if (formState.onlineLanguages?.length) {
        publicationInfo.online = {
          language: formState.onlineLanguages,
        };
      }
      const printInfo = {};
      if (formState.printLanguages?.length) {
        printInfo.language = formState.printLanguages;
      }
      if (formState.editionTypes?.length) {
        printInfo.editionType = formState.editionTypes;
      }
      if (formState.pubTypes?.length) {
        printInfo.pubType = formState.pubTypes;
      }
      if (formState.pubCategories?.length) {
        printInfo.pubCategory = formState.pubCategories;
      }
      if (Object.keys(printInfo).length) {
        publicationInfo.print = printInfo;
      }
      const finalPublicationInfo = Object.keys(publicationInfo).length
        ? publicationInfo
        : undefined;

      onSubmit({
        division: formState.division || undefined,
        displayDivisionName: formState.displayDivisionName || undefined,
        sortOrder:
          formState.sortOrder === "" ? undefined : Number(formState.sortOrder),
        showInNavigation: formState.showInNavigation,
        showInMailer: formState.showInMailer,
        publicationInfo: finalPublicationInfo,
      });
    } else if (type === "subDivision") {
      const toList = (text) =>
        text
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

      onSubmit({
        subDivision: formState.subDivision || undefined,
        description: formState.description || undefined,
        keywords: toList(formState.keywordsText || ""),
        examples: toList(formState.examplesText || ""),
        displayNavigation: formState.displayNavigation,
        id: formState.id,
      });
    }
  };

  const renderDivisionFields = () => (
    <Stack spacing={2} sx={{ mt: 1 }}>
      <TextField
        label="Division"
        value={formState.division}
        onChange={(e) => handleChange("division", e.target.value)}
        fullWidth
      />
      <TextField
        label="Display Division Name"
        value={formState.displayDivisionName}
        onChange={(e) => handleChange("displayDivisionName", e.target.value)}
        fullWidth
      />
      <TextField
        label="Sort Order"
        type="number"
        value={formState.sortOrder}
        onChange={(e) => handleChange("sortOrder", e.target.value)}
        fullWidth
      />
      <FormControlLabel
        control={
          <Switch
            checked={formState.showInNavigation}
            onChange={(e) => handleChange("showInNavigation", e.target.checked)}
          />
        }
        label="Show in Navigation"
      />
      <FormControlLabel
        control={
          <Switch
            checked={formState.showInMailer}
            onChange={(e) => handleChange("showInMailer", e.target.checked)}
          />
        }
        label="Show in Mailer"
      />
      <Typography variant="subtitle2" color="text.secondary">
        Online Publication
      </Typography>
      <CustomMultiSelect
        dropdownToggleWidth={260}
        dropdownWidth={320}
        keyId="id"
        keyName="name"
        title="Online Languages"
        options={languageOptions}
        selectedItems={formState.onlineLanguages || []}
        setSelectedItems={(items) => handleChange("onlineLanguages", items)}
      />
      <Typography variant="subtitle2" color="text.secondary">
        Print Publication
      </Typography>
      <CustomMultiSelect
        dropdownToggleWidth={260}
        dropdownWidth={320}
        keyId="id"
        keyName="name"
        title="Print Languages"
        options={languageOptions}
        selectedItems={formState.printLanguages || []}
        setSelectedItems={(items) => handleChange("printLanguages", items)}
      />
      <CustomMultiSelect
        dropdownToggleWidth={260}
        dropdownWidth={320}
        keyId="id"
        keyName="name"
        title="Edition Types"
        options={editionOptions}
        selectedItems={formState.editionTypes || []}
        setSelectedItems={(items) => handleChange("editionTypes", items)}
      />
      <CustomMultiSelect
        dropdownToggleWidth={260}
        dropdownWidth={320}
        keyId="id"
        keyName="name"
        title="Publication Types"
        options={pubTypeOptions}
        selectedItems={formState.pubTypes || []}
        setSelectedItems={(items) => handleChange("pubTypes", items)}
      />
      <CustomMultiSelect
        dropdownToggleWidth={260}
        dropdownWidth={320}
        keyId="id"
        keyName="name"
        title="Publication Categories"
        options={pubCategoryOptions}
        selectedItems={formState.pubCategories || []}
        setSelectedItems={(items) => handleChange("pubCategories", items)}
      />
    </Stack>
  );

  const renderSubDivisionFields = () => (
    <Stack spacing={2} sx={{ mt: 1 }}>
      <TextField
        label="Sub Division"
        value={formState.subDivision}
        onChange={(e) => handleChange("subDivision", e.target.value)}
        fullWidth
      />
      <TextField
        label="Description"
        value={formState.description}
        onChange={(e) => handleChange("description", e.target.value)}
        fullWidth
        multiline
        minRows={2}
      />
      <TextField
        label="Keywords (comma separated)"
        value={formState.keywordsText}
        onChange={(e) => handleChange("keywordsText", e.target.value)}
        fullWidth
      />
      <TextField
        label="Examples (comma separated)"
        value={formState.examplesText}
        onChange={(e) => handleChange("examplesText", e.target.value)}
        fullWidth
      />
      <FormControlLabel
        control={
          <Switch
            checked={formState.displayNavigation}
            onChange={(e) =>
              handleChange("displayNavigation", e.target.checked)
            }
          />
        }
        label="Display Navigation"
      />
    </Stack>
  );

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: 4,
        },
      }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {type === "division" ? (
          <>
            <BusinessIcon color="primary" />
            Edit Division
          </>
        ) : (
          <>
            <CategoryIcon color="primary" />
            Edit Sub Division
          </>
        )}
      </DialogTitle>
      <DialogContent dividers>
        {type === "division"
          ? renderDivisionFields()
          : renderSubDivisionFields()}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
        >
          {saving ? "Saving..." : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

EditClusterDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  type: PropTypes.oneOf(["division", "subDivision"]),
  initialData: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  saving: PropTypes.bool,
  languageOptions: PropTypes.array,
  editionOptions: PropTypes.array,
  pubTypeOptions: PropTypes.array,
  pubCategoryOptions: PropTypes.array,
};

export default EditClusterDialog;


