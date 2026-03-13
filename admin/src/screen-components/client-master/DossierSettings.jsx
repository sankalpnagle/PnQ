import { Box, Tab, Tabs } from "@mui/material";
import PropTypes from "prop-types";
import React, { useEffect, useMemo } from "react";
import FrontSettings from "./dossier-settings/FrontSettings";
import HeaderSettings from "./dossier-settings/HeaderSettings";
import axiosInstance from "../../../axiosConfig";
import useFetchMongoData from "../../hooks/useFetchMongoData";

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}
const DossierSettings = ({ row }) => {
  const [value, setValue] = React.useState(0);
  const [initialData, setInitialData] = React.useState({});

  const { data } = useFetchMongoData(`/getClientLogo`);

  const logos = useMemo(() => {
    return data?.logos;
  }, [data]);

  const fetchDossierSettings = async () => {
    try {
      const response = await axiosInstance.get(
        `/clientDossierSettings?clientId=${row?.clientId}`
      );
      if (response.data.responseData.statusCode === 1) {
        setInitialData(response.data.responseData.data);
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  useEffect(() => {
    fetchDossierSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  return (
    <Box
      width={"100%"}
      border={"1px solid #e0e0e0"}
      borderRadius={2}
      p={2}
      position="relative"
    >
      <Box sx={{ width: "100%", height: "82vh" }}>
        <Box
          sx={{
            flexGrow: 1,
            bgcolor: "background.paper",
            display: "flex",
            height: 224,
          }}
        >
          <Tabs
            value={value}
            onChange={handleChange}
            aria-label="basic tabs example"
            orientation="vertical"
            sx={{ borderRight: 1, borderColor: "divider" }}
          >
            <Tab label="Front Setting" {...a11yProps(0)} />
            <Tab label="Header Settings" {...a11yProps(1)} />
          </Tabs>
        </Box>

        {/* Display the content in front of the tabs */}
        <Box sx={{ position: "absolute", top: 10, left: "200px", zIndex: 10 }}>
          <Box sx={{ display: value === 0 ? "block" : "none" }}>
            <FrontSettings
              row={row}
              logos={logos}
              setTabValue={setValue}
              initialData={initialData}
              fetchInitialData={fetchDossierSettings}
            />
          </Box>
          <Box sx={{ display: value === 1 ? "block" : "none" }}>
            <HeaderSettings
              row={row}
              logos={logos}
              initialData={initialData}
              fetchInitialData={fetchDossierSettings}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

DossierSettings.propTypes = {
  row: PropTypes.object,
};
export default DossierSettings;
