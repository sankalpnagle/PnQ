import PropTypes from "prop-types";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";
import LanguageIcon from "@mui/icons-material/Language";
import PrintIcon from "@mui/icons-material/Print";
import { Paper } from "@mui/material";

const TAB_CONFIG = [
  {
    value: "online",
    label: "Online",
    icon: <LanguageIcon />,
    permissionKey: "online",
  },
  {
    value: "print",
    label: "Print",
    icon: <PrintIcon />,
    permissionKey: "print",
  },
];

const MenuTabs = ({ value, setValue, permission = {}, setGridData }) => {
  const handleChange = (event, newValue) => {
    setValue(newValue);
    setGridData([]);
  };

  return (
    <Box sx={{ width: "100%" }} component={Paper}>
      <Tabs value={value} onChange={handleChange} aria-label="Menu tabs">
        {TAB_CONFIG.map((tab) => (
          <Tab
            key={tab.value}
            value={tab.value}
            icon={tab.icon}
            iconPosition="start"
            label={tab.label}
            disabled={!permission[tab.permissionKey]}
          />
        ))}
      </Tabs>
    </Box>
  );
};

MenuTabs.propTypes = {
  value: PropTypes.string.isRequired,
  setValue: PropTypes.func.isRequired,
  permission: PropTypes.object,
  setGridData: PropTypes.func.isRequired,
};
export default MenuTabs;
