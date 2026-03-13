import PropTypes from "prop-types";
import {
  AttachFileOutlined,
  ControlCameraOutlined,
  Edit as EditIcon,
  CloseOutlined,
} from "@mui/icons-material";
import ActionGroupWrapper from "../../../../@core/MUI-Core/ModernButtonGroup";
import { Box } from "@mui/material";
import useQc1ButtonPermissions from "../../hook/useQc1ButtonPermissions";

const AccordionActions = ({
  isShowSecondAccordion,
  unGroupLoading,
  setMultipleEditOpen,
  handleGroupModalOpen,
  handleUnGroup,
  setOpenAddCompanies,
}) => {
  const { groupPermission, unGroupPermission, addRemoveCompany } =
    useQc1ButtonPermissions("QC1-Online");
  if (!isShowSecondAccordion) return null;

  const buttons = [
    {
      key: "edit",
      label: "Edit",
      icon: <EditIcon fontSize="small" />,
      tooltip: "Edit",
      show: true,
      onClick: () => setMultipleEditOpen(true),
    },
    {
      key: "group",
      label: "Group",
      icon: <AttachFileOutlined fontSize="small" />,
      tooltip: "Group Items",
      show: groupPermission,
      onClick: handleGroupModalOpen,
    },
    {
      key: "ungroup",
      label: "UnGroup",
      icon: <ControlCameraOutlined fontSize="small" />,
      tooltip: unGroupLoading ? "Loading…" : "UnGroup Items",
      show: unGroupPermission,
      onClick: handleUnGroup,
    },
    {
      key: "company",
      label: "Companies",
      icon: <CloseOutlined fontSize="small" />,
      tooltip: "Add & Remove Companies",
      show: addRemoveCompany,
      onClick: () => setOpenAddCompanies(true),
    },
  ];

  return (
    <Box mt={1}>
      <ActionGroupWrapper buttons={buttons.filter((btn) => btn.show)} />
    </Box>
  );
};

AccordionActions.propTypes = {
  isShowSecondAccordion: PropTypes.bool.isRequired,
  unGroupLoading: PropTypes.bool,
  setMultipleEditOpen: PropTypes.func.isRequired,
  handleGroupModalOpen: PropTypes.func.isRequired,
  handleUnGroup: PropTypes.func.isRequired,
  setOpenAddCompanies: PropTypes.func.isRequired,
};

export default AccordionActions;
