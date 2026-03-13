import PropTypes from "prop-types";
import { Box, Tab, Tabs } from "@mui/material";
// Icons
import BarChartIcon from "@mui/icons-material/BarChart";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PersonIcon from "@mui/icons-material/Person";
import PeopleIcon from "@mui/icons-material/People";

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const defaultTabs = [
  {
    label: "QC Activity",
    icon: <BarChartIcon />,
  },
  {
    label: "Logs",
    icon: <ListAltIcon />,
  },
  {
    label: "User Efforts",
    icon: <PersonIcon />,
  },
  {
    label: "Total Efforts",
    icon: <PeopleIcon />,
  },
];

const NavigateTabs = ({ value, handleChange, tabs = defaultTabs }) => {
  return (
    <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
      <Tabs value={value} onChange={handleChange} aria-label="navigation tabs">
        {tabs.map((tab, index) => (
          <Tab
            key={index}
            label={tab.label}
            {...a11yProps(index)}
            icon={tab.icon}
            iconPosition="start"
          />
        ))}
      </Tabs>
    </Box>
  );
};

NavigateTabs.propTypes = {
  value: PropTypes.number.isRequired,
  handleChange: PropTypes.func.isRequired,
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.node,
    })
  ),
};

export default NavigateTabs;
