import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import axiosInstance from "../../../../axiosConfig";
import toast from "react-hot-toast";
import PropTypes from "prop-types";

const FrontSettings = ({
  row,
  logos = [],
  setTabValue,
  initialData = {},
  fetchInitialData,
}) => {
  const [fields, setFields] = useState([
    { label: "Client Logo", value: "", logoPath: "" },
    { label: "Agency Logo", value: "", logoPath: "" },
    { label: "PNQ Logo", value: "", logoPath: "" },
  ]);

  const isDataAvailable = Object.keys(initialData).length > 0;

  useEffect(() => {
    const mapLogoFields = (logoName, label) => ({
      label,
      value: logoName,
      logoPath: logos.find((logo) => logo.logoName === logoName)?.url || null,
    });

    setFields([
      mapLogoFields(initialData?.clientLogo, "Client Logo"),
      mapLogoFields(initialData?.agencyLogo, "Agency Logo"),
      mapLogoFields(initialData?.cirrusLogo, "PNQ Logo"),
    ]);
  }, [initialData, logos]);

  const handleSelectChange = (index, event) => {
    const selectedLogo = logos.find(
      (logo) => logo.logoName === event.target.value
    );
    setFields((prevFields) =>
      prevFields.map((field, i) =>
        i === index
          ? {
              ...field,
              value: selectedLogo.logoName,
              logoPath: selectedLogo.url,
            }
          : field
      )
    );
  };

  const handleSubmitData = async () => {
    try {
      const requestData = {
        clientId: row?.clientId,
        updateType: isDataAvailable ? "U" : "I",
        clientLogo: fields[0].value,
        agencyLogo: fields[1].value,
        cirrusLogo: fields[2].value,
      };
      const response = await axiosInstance.post(
        `/updateClientDossierSettings`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        if (!initialData) setTabValue(0);
        toast.success(response.data.processStatus.result);
        fetchInitialData();
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <Box width="600px">
      <TextField
        size="small"
        label="Client Name"
        InputProps={{ readOnly: true }}
        InputLabelProps={{ shrink: true }}
        fullWidth
        value={row?.clientName}
      />
      {fields.map((item, index) => (
        <Box key={item.label} display="flex" alignItems="center" gap={2} my={2}>
          <FormControl fullWidth size="small">
            <InputLabel id={item.label}>{item.label}</InputLabel>
            <Select
              labelId={item.label}
              value={item.value || ""}
              label={item.label}
              onChange={(event) => handleSelectChange(index, event)}
            >
              {logos.map((logo) => (
                <MenuItem value={logo.logoName} key={logo.logoId}>
                  {logo.logoName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Box
            component="img"
            alt={item.label}
            src={item.logoPath || null}
            sx={{
              position: "relative",
              width: 100,
              height: 100,
              border: "1px solid #ddd",
              borderRadius: "8px",
              boxShadow: 2,
              transition: "box-shadow 0.3s ease-in-out",
              "&:hover": {
                boxShadow: 4,
              },
              // mimic animate-image-border
              "@keyframes imageBorder": {
                "0%": { borderColor: "var(--primary)" },
                "50%": { borderColor: "var(--primary-light)" },
                "100%": { borderColor: "var(--primary)" },
              },
              animation: "imageBorder 3s infinite",
            }}
          />
        </Box>
      ))}
      <Button variant="contained" fullWidth onClick={handleSubmitData}>
        {isDataAvailable ? "Update" : "Insert"}
      </Button>
    </Box>
  );
};

FrontSettings.propTypes = {
  row: PropTypes.shape({
    clientId: PropTypes.string,
    clientName: PropTypes.string,
  }).isRequired,
  logos: PropTypes.arrayOf(
    PropTypes.shape({
      logoId: PropTypes.any.isRequired,
      logoName: PropTypes.string.isRequired,
      url: PropTypes.string,
    })
  ),
  setTabValue: PropTypes.func.isRequired,
  initialData: PropTypes.shape({
    clientLogo: PropTypes.string,
    agencyLogo: PropTypes.string,
    cirrusLogo: PropTypes.string,
  }),
  fetchInitialData: PropTypes.func.isRequired,
};

FrontSettings.defaultProps = {
  logos: [],
  initialData: {},
};

export default FrontSettings;
