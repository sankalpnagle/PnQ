import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
} from "@mui/material";
import { useEffect, useState } from "react";
import axiosInstance from "../../../../axiosConfig";
import toast from "react-hot-toast";
import PropTypes from "prop-types";

const HeaderSettings = ({
  row,
  logos = [],
  initialData = {},
  fetchInitialData,
}) => {
  // * setting up initial data
  useEffect(() => {
    if (initialData) {
      setLogoFields([
        {
          label: "Left Logo",
          value: initialData?.leftLogo?.isActive,
          logoPath: initialData?.leftLogo?.logo,
          url: logos.find(
            (logo) => logo.logoName === initialData?.leftLogo?.logo
          )?.url,
        },
        {
          label: "Right Logo",
          value: initialData?.rightLogo?.isActive,
          logoPath: initialData?.rightLogo?.logo,
          url: logos.find(
            (logo) => logo.logoName === initialData?.rightLogo?.logo
          )?.url,
        },
      ]);
      setYesNoFields([
        {
          label: "Publication Name",
          value: initialData?.publicationName ? "Yes" : "No",
        },
        {
          label: "Edition Name",
          value: initialData?.editionName ? "Yes" : "No",
        },
        {
          label: "Article Date",
          value: initialData?.articleDate ? "Yes" : "No",
        },
        {
          label: "Page No",
          value: initialData?.pageNumber ? "Yes" : "No",
        },
        { label: "Size", value: initialData?.size ? "Yes" : "No" },
      ]);
      setCenterDescription(initialData?.centerDescription);
    }
  }, [initialData]);

  const [yesNoFields, setYesNoFields] = useState([
    { label: "Publication Name", value: "" },
    { label: "Edition Name", value: "" },
    { label: "Article Date", value: "" },
    { label: "Page No", value: "" },
    { label: "Size", value: "" },
  ]);

  const [logoFields, setLogoFields] = useState([
    { label: "Left Logo", value: true, logoPath: "", url: "" },
    { label: "Right Logo", value: true, logoPath: "", url: "" },
  ]);

  const [centerDescription, setCenterDescription] = useState(true);

  const handleSwitchChange = (index, event) => {
    const updatedFields = logoFields.map((field, i) =>
      i === index ? { ...field, value: event.target.checked } : field
    );
    setLogoFields(updatedFields);
  };

  const handleSelectChange = (index, event) => {
    const selectedLogo = logos.find(
      (logo) => logo.logoName === event.target.value
    );

    const updatedFields = logoFields.map((field, i) =>
      i === index
        ? {
            ...field,
            logoPath: selectedLogo.logoName,
            url: selectedLogo.url,
          }
        : field
    );
    setLogoFields(updatedFields);
  };

  // Handle select change for Yes/No fields
  const handleYesNoChange = (index, event) => {
    const updatedFields = yesNoFields.map((field, i) =>
      i === index ? { ...field, value: event.target.value } : field
    );
    setYesNoFields(updatedFields);
  };

  const handleSubmitData = async () => {
    try {
      const leftLogo = {
        logo: logoFields[0].logoPath,
        isActive: logoFields[0].value,
      };
      const rightLogo = {
        logo: logoFields[1].logoPath,
        isActive: logoFields[1].value,
      };

      const yesNoData = {
        publicationName: yesNoFields[0].value === "Yes",
        editionName: yesNoFields[1].value === "Yes",
        articleDate: yesNoFields[2].value === "Yes",
        pageNumber: yesNoFields[3].value === "Yes",
        size: yesNoFields[4].value === "Yes",
      };

      const requestData = {
        clientId: row?.clientId,
        updateType: initialData ? "U" : "I",
        leftLogo: leftLogo,
        rightLogo: rightLogo,
        centerDescription,
        ...yesNoData,
      };

      const response = await axiosInstance.post(
        `/updateClientDossierSettings`,
        requestData
      );

      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.result);
        fetchInitialData();
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      console.error("Error submitting data:", error.message);
      toast.error("Error submitting data.");
    }
  };

  return (
    <Box width={"600px"}>
      {/* logo fields */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {logoFields.map((field, index) => (
          <Box
            key={field.label}
            sx={{ display: "flex", alignItems: "center", gap: 2 }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={field.value}
                  onChange={(event) => handleSwitchChange(index, event)}
                />
              }
              label={field.label}
              name={field.label}
            />
            <FormControl key={field.label} fullWidth size="small">
              <InputLabel id={field.label}>{field.label}</InputLabel>
              <Select
                labelId={field.label}
                value={field.logoPath || null}
                label={field.label}
                onChange={(event) => handleSelectChange(index, event)}
              >
                {logos?.map((logo) => (
                  <MenuItem key={logo.logoName} value={logo.logoName}>
                    {logo.logoName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box
              component="img"
              alt={field.label}
              src={field.url || null}
              height={100}
              width={100}
              sx={{
                position: "relative",
                width: 100,
                height: 100,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2, // rounded-md
                boxShadow: 3, // shadow-lg
                transition: "box-shadow 0.2s ease-in-out",
                "&:hover": {
                  boxShadow: 6, // shadow-xl
                },
              }}
            />
          </Box>
        ))}
        <FormControlLabel
          control={
            <Switch
              checked={centerDescription}
              onChange={(e) => setCenterDescription(e.target.checked)}
            />
          }
          label={"Center Description"}
          name={"Center Description"}
        />
      </Box>

      {/* yes/no fields */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {yesNoFields.map((field, index) => (
          <FormControl key={field.label} size="small" fullWidth>
            <InputLabel id={field.label}>{field.label}</InputLabel>
            <Select
              labelId={field.label}
              value={field.value}
              label={field.label}
              onChange={(event) => handleYesNoChange(index, event)}
            >
              <MenuItem value={""}>
                <em>None</em>
              </MenuItem>
              <MenuItem value={"Yes"}>Yes</MenuItem>
              <MenuItem value={"No"}>No</MenuItem>
            </Select>
          </FormControl>
        ))}
      </Box>

      <Button
        fullWidth
        variant="contained"
        onClick={handleSubmitData}
        sx={{ mt: 1 }}
      >
        {initialData ? "Update" : "Insert"}
      </Button>
    </Box>
  );
};

HeaderSettings.propTypes = {
  row: PropTypes.shape({
    clientId: PropTypes.string,
  }).isRequired,
  logos: PropTypes.arrayOf(
    PropTypes.shape({
      logoName: PropTypes.string.isRequired,
      url: PropTypes.string,
    })
  ),
  initialData: PropTypes.shape({
    leftLogo: PropTypes.shape({
      logo: PropTypes.string,
      isActive: PropTypes.bool,
    }),
    rightLogo: PropTypes.shape({
      logo: PropTypes.string,
      isActive: PropTypes.bool,
    }),
    publicationName: PropTypes.bool,
    editionName: PropTypes.bool,
    articleDate: PropTypes.bool,
    pageNumber: PropTypes.bool,
    size: PropTypes.bool,
    centerDescription: PropTypes.bool,
  }),
  fetchInitialData: PropTypes.func.isRequired,
};
export default HeaderSettings;
