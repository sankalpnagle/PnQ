import PropTypes from "prop-types";
import { Box, FormControlLabel, Switch } from "@mui/material";
import CopyButton from "../../../../../@core/CopyButton";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ActionGroupWrapper from "../../../../../@core/MUI-Core/ModernButtonGroup";
import useQc1ButtonPermissions from "../../../hook/useQc1ButtonPermissions";

const EditModalActions = ({
  iframeURI,
  row,
  socialFeedId,
  handleSubmitParent,
  isFiltered,
  isSimilar,
  handleSkipAndNext,
  handleSaveAndClose,
  showOnlyClientCompanies,
  handleShowClientCompaniesToggle,
}) => {
  const { showClientCompaniesInDetails } =
    useQc1ButtonPermissions("QC1-Online");
  console.log("showClientCompaniesInDetails", showClientCompaniesInDetails);
  const buttons = [
    {
      key: "savePartial",
      label: `Save Partial & ${isFiltered ? "Close" : "Next"}`,
      tooltip: "Save partially",
      show: true,
      onClick: () => handleSubmitParent(false, true),
    },
    {
      key: "skipNext",
      label: "Skip & Next",
      tooltip: "Skip and go to next",
      show: !isSimilar,
      onClick: handleSkipAndNext,
    },
    {
      key: "saveNext",
      label: "Save & Next",
      tooltip: "Save and go to next",
      show: !isSimilar,
      onClick: () => handleSubmitParent(false, false),
    },
    {
      key: "saveClose",
      label: "Save & Close",
      tooltip: "Save and close dialog",
      show: true,
      onClick: () => handleSaveAndClose(false),
    },
    {
      label: "View Article",
      onClick: () =>
        window.open(
          iframeURI || row?.feedInfo?.link,
          "_blank",
          "noopener,noreferrer",
        ),
      icon: <OpenInNewIcon fontSize="small" />,
      show: true,
    },
    {
      label: socialFeedId,
      icon: <CopyButton id={socialFeedId} />,
      show: true,
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1,
        px: 1,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <ActionGroupWrapper buttons={buttons.filter((btn) => btn.show)} />
      </Box>

      {showClientCompaniesInDetails && (
        <FormControlLabel
          control={
            <Switch
              checked={showOnlyClientCompanies}
              onChange={handleShowClientCompaniesToggle}
              size="small"
            />
          }
          label="Client companies"
        />
      )}
    </Box>
  );
};

EditModalActions.propTypes = {
  iframeURI: PropTypes.string,
  row: PropTypes.object,
  socialFeedId: PropTypes.string.isRequired,
  handleSubmitParent: PropTypes.func.isRequired,
  isFiltered: PropTypes.bool.isRequired,
  isSimilar: PropTypes.bool.isRequired,
  handleSkipAndNext: PropTypes.func.isRequired,
  handleSaveAndClose: PropTypes.func.isRequired,
  showOnlyClientCompanies: PropTypes.bool,
  handleShowClientCompaniesToggle: PropTypes.func,
};

export default EditModalActions;
