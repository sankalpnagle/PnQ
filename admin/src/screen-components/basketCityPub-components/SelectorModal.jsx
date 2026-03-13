import PropTypes from "prop-types";
import ModalMotionWrapper from "../../@core/MotionModalWrapper";
import Selector from "./Selector";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";

const SelectorModal = ({
  open,
  setOpen,
  cityData,
  companyData,
  publications,
  clientId,
  clusterData,
  fetchCBCP,
  city,
  setCity,
  loading,
}) => {
  const handleClose = () => setOpen(false);
  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
      showCloseIcon
    >
      <ModalMotionWrapper>
        {loading && <LinearIndeterminate />}
        <Selector
          cityData={cityData}
          companyData={companyData}
          publications={publications}
          clientId={clientId}
          clusterData={clusterData}
          fetchCBCP={fetchCBCP}
          city={city}
          setCity={setCity}
          handleClose={handleClose}
          open={open}
        />
      </ModalMotionWrapper>
    </BaseSlideModal>
  );
};

SelectorModal.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  cityData: PropTypes.any,
  companyData: PropTypes.any,
  publications: PropTypes.any,
  clientId: PropTypes.any,
  clusterData: PropTypes.any,
  fetchCBCP: PropTypes.func,
  city: PropTypes.any,
  setCity: PropTypes.func,
  loading: PropTypes.bool,
};

export default SelectorModal;
