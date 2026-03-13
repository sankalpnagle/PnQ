import PropTypes from "prop-types";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import {
  Description as ManualIcon,
  ListAlt as BulkIcon,
  MoreHoriz as OtherIcon,
  Search as ResearchIcon,
  OndemandVideo,
  SmartToy as AutomationIcon,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import axiosInstance from "../../../../axiosConfig";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 0 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

export default function BasicTabs({ value, setValue, setAutomationTabVisible }) {
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    const fetchPermission = async () => {
      try {
        const response = await axiosInstance.get(
          `/buttonsPermissions?screenId=Research-automation-tab`
        );
        if (response.data.apiStatus.statusCode === 1) {
          const permission = response.data.responseData?.data?.research_automation;
          const isPermitted = permission === "Yes";
          setHasPermission(isPermitted);
          if (setAutomationTabVisible) {
            setAutomationTabVisible(isPermitted);
          }
        }
      } catch (error) {
        console.log(error.message);
      }
    };
    fetchPermission();
  }, []);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const tabs = [
    { label: "Error", icon: <ManualIcon />, id: 'error' },
    // { label: "Bulk", icon: <BulkIcon /> },
    // { label: "Other", icon: <OtherIcon /> },
    { label: "Research", icon: <ResearchIcon />, id: 'research' },
    { label: "Media", icon: <OndemandVideo />, id: 'media' },
  ];

  if (hasPermission) {
    tabs.push({ label: "Report Automation", icon: <AutomationIcon />, id: 'automation' });
  }

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="manual upload tabs"
          sx={{
            "& .MuiTabs-flexContainer": { gap: 2 },
          }}
        >
          {tabs.map((tab, index) => (
            <Tab
              key={index}
              label={tab.label}
              icon={tab.icon}
              iconPosition="start"
              {...a11yProps(index)}
              sx={{
                minHeight: 48,
                minWidth: "auto",
                px: 1.5,
                "&.Mui-selected": {
                  color: "primary.main",
                },
              }}
            />
          ))}
        </Tabs>
      </Box>
    </Box>
  );
}

BasicTabs.propTypes = {
  value: PropTypes.number.isRequired,
  setValue: PropTypes.func.isRequired,
};
