import PropTypes from "prop-types";
import CommonGrid from "./CommonGrid";

const OnlinePublicationNew = ({
  clientId,
  setSelectedMainTab,
  setShowSyncWarning,
}) => {
  return (
    <CommonGrid
      clientId={clientId}
      setSelectedMainTab={setSelectedMainTab}
      setShowSyncWarning={setShowSyncWarning}
    />
  );
};

OnlinePublicationNew.propTypes = {
  clientId: PropTypes.string.isRequired,
  setSelectedMainTab: PropTypes.func.isRequired,
  setShowSyncWarning: PropTypes.func.isRequired,
};

export default OnlinePublicationNew;
