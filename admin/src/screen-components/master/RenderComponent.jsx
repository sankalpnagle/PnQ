import PropTypes from "prop-types";
import CityMaster from "./city-master/CityMaster";
import CompanyMaster from "../company-master/CompanyMaster";
import PublicationGroupMaster from "./publication-group-master/PublicationGroupMaster";
import PublicationMaster from "../publication-master/PublicationMaster";
import PublicationMasterOnline from "../publication-master-online/PublicationMasterOnline";
import StateMaster from "./state-master/StateMaster";
import CountryMaster from "./country-master/CountryMaster";
import UserMaster from "./user-master/UserMaster";
import IndustryMaster from "./industry-master/IndustryMaster";
import ClusterMaster from "./cluster-master/ClusterMaster";
import HolidayMaster from "./holiday/HolidayMaster";
import { useContext } from "react";
import { ResearchContext } from "../../context/ContextProvider";

const RenderComponent = ({ value }) => {
  const { screenPermissions } = useContext(ResearchContext);

  switch (value) {
    case "City":
      return screenPermissions?.CityMaster ? <CityMaster /> : null;
    case "Company":
      return screenPermissions?.CompanyMaster ? <CompanyMaster /> : null;
    case "Pub Group":
      return screenPermissions?.PublicationGroupMaster ? (
        <PublicationGroupMaster />
      ) : null;
    case "Pub Print":
      return screenPermissions?.PublicationMaster ? (
        <PublicationMaster />
      ) : null;
    case "Pub Online":
      return screenPermissions?.PublicationMasterOnline ? (
        <PublicationMasterOnline />
      ) : null;
    case "State":
      return screenPermissions?.StateMaster ? <StateMaster /> : null;
    case "Country":
      return screenPermissions?.CountryMaster ? <CountryMaster /> : null;
    case "User":
      return screenPermissions?.UserMaster ? <UserMaster /> : null;
    case "Industry":
      return screenPermissions?.IndustryMaster ? <IndustryMaster /> : null;
    case "Cluster":
      return <ClusterMaster />;
    case "Holiday":
      return screenPermissions?.HolidayMaster ? <HolidayMaster /> : null;

    default:
      return null;
  }
};

RenderComponent.propTypes = {
  value: PropTypes.string.isRequired,
  userRole: PropTypes.string.isRequired,
};

export default RenderComponent;
