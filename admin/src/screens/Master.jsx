import { useContext, useEffect, useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmailIcon from "@mui/icons-material/Email";
import PublicIcon from "@mui/icons-material/Public";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import RenderComponent from "../screen-components/master/RenderComponent";
import { ResearchContext } from "../context/ContextProvider";
import HorizontalMenuBar from "../@core/HorizontalMenuBar";
import useSettings from "../hooks/useSettings";

const Master = () => {
  const [selectedItem, setSelectedItem] = useState("Company");
  const { screenPermissions } = useContext(ResearchContext);

  const { defaultMaster, masterPriority } = useSettings();

  // Set initial selected item based on defaultMaster from settings
  const masterMap = {
    CompanyMaster: "Company",
    UserMaster: "User",
    PublicationGroupMaster: "Pub Group",
    PublicationMaster: "Pub Print",
    PublicationMasterOnline: "Pub Online",
    ClusterMaster: "Cluster",
    HolidayMaster: "Holiday",
  };
  const inverseMasterMap = Object.fromEntries(
    Object.entries(masterMap).map(([k, v]) => [v, k])
  );

  useEffect(() => {
    if (defaultMaster) {
      setSelectedItem(masterMap[defaultMaster] || "Company");
    }
  }, [defaultMaster]);

  const menuOptions = [
    {
      label: "Company",
      icon: <EmailIcon />,
      permission: screenPermissions?.CompanyMaster,
    },
    // {
    //   label: "State Master",
    //   icon: <BusinessIcon />,
    //   permission: screenPermissions?.StateMaster,
    // },
    // {
    //   label: "Country Master",
    //   icon: <LocationCityIcon />,
    //   permission: screenPermissions?.CountryMaster,
    // },
    {
      label: "User",
      icon: <AccountCircleIcon />,
      permission: screenPermissions?.UserMaster,
    },
    {
      label: "Pub Group",
      icon: <PublicIcon />,
      permission: screenPermissions?.PublicationGroupMaster,
    },
    {
      label: "Pub Print",
      icon: <PublicIcon />,
      permission: screenPermissions?.PublicationMaster,
    },
    {
      label: "Pub Online",
      icon: <PriorityHighIcon />,
      permission: screenPermissions?.PublicationMasterOnline,
    },
    // {
    //   label: "Industry Master",
    //   icon: <PriorityHighIcon />,
    //   permission: screenPermissions?.IndustryMaster,
    // },
    {
      label: "Cluster",
      icon: <DashboardIcon />,
      permission: screenPermissions?.ClusterMaster,
    },
    {
      label: "City",
      icon: <LocationOnIcon />,
      permission: screenPermissions?.CityMaster,
    },
    {
      label: "Holiday",
      icon: <EventAvailableIcon />,
      permission: screenPermissions?.HolidayMaster,
    },
  ];

  // Apply permissions
  const visibleMenuOptions = menuOptions.filter((option) => option.permission);

  // Sort by masterPriority
  const sortedMenuOptions = useMemo(() => {
    return [...visibleMenuOptions].sort((a, b) => {
      const keyA = inverseMasterMap[a.label];
      const keyB = inverseMasterMap[b.label];

      const indexA = masterPriority.indexOf(keyA);
      const indexB = masterPriority.indexOf(keyB);

      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });
  }, [visibleMenuOptions, masterPriority]);

  return (
    <Box sx={{ px: 2 }}>
      <Typography component="div" sx={{ mt: 0.5 }}>
        <HorizontalMenuBar
          menuOptions={sortedMenuOptions}
          selectedMenu={selectedItem}
          setSelectedMenu={setSelectedItem}
        />
      </Typography>
      <RenderComponent value={selectedItem} />
    </Box>
  );
};

export default Master;
