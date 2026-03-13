import PropTypes from "prop-types";
import {
  Divider,
  TextField,
  InputAdornment,
  FormControlLabel,
  Switch,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import PageviewIcon from "@mui/icons-material/Pageview";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CopyButton from "../../../../@core/CopyButton";
import ActionGroupWrapper from "../../../../@core/MUI-Core/ModernButtonGroup";

import {
  Merge as MergeIcon,
  CallSplit as CallSplitIcon,
  Campaign as CampaignIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import useQc1ButtonPermissions from "../../hook/useQc1ButtonPermissions";
import { useApiMutation } from "../../../../hooks/useApiMutation";
import { markAsWrongCropped } from "../../../../api/qc1/print/print";
import { snack } from "../../../../@core/providers/SnackProvider";
import { useCallback } from "react";

// Common onSuccess handler for mutations
const createMutationSuccessHandler = (message) => (response) => {
  snack.success(response?.message || message);
};

const validateArticleId = (articleId, warningMessage) => {
  if (!articleId) {
    snack.warning(warningMessage);
    return false;
  }
  return true;
};

const EditModalButtonGroup = ({
  setPageNumber,
  updateHeaderData,
  handleSkip,
  handleStitchOpen,
  handleUnStitchOpen,
  isMultiple,
  pageNumber,
  link,
  articleId,
  isWrongCropped,
  onMarkCroppingSuccess,
  handleShowClientCompaniesToggle,
  showOnlyClientCompanies,
}) => {
  const { stitch, unStitch, showClientCompaniesInDetails } =
    useQc1ButtonPermissions();

  // Mutation for marking as wrong cropped
  const { mutate: markWrongCropped, isPending: wrongCroppedLoading } =
    useApiMutation(markAsWrongCropped, {
      onSuccess: (response) => {
        createMutationSuccessHandler(
          "Articles marked as wrong cropped successfully",
        )(response);
        onMarkCroppingSuccess?.();
      },
    });

  // Mutation for marking as correct cropped
  const { mutate: markCorrectCropped, isPending: correctCroppedLoading } =
    useApiMutation(markAsWrongCropped, {
      onSuccess: (response) => {
        createMutationSuccessHandler(
          "Articles marked as correct cropped successfully",
        )(response);
        onMarkCroppingSuccess?.();
      },
    });

  const handleMarkWrongCropped = useCallback(() => {
    if (
      !validateArticleId(
        articleId,
        "No article selected to mark as wrong cropped",
      )
    )
      return;
    markWrongCropped({
      articleIds: String(articleId),
      type: "mark",
    });
  }, [articleId, markWrongCropped]);

  const handleMarkCorrectCropped = useCallback(() => {
    if (
      !validateArticleId(
        articleId,
        "No article selected to mark as correct cropped",
      )
    )
      return;
    markCorrectCropped({
      articleIds: String(articleId),
      type: "unmark",
    });
  }, [articleId, markCorrectCropped]);
  const buttons = [
    {
      label: "Save",
      onClick: () => updateHeaderData(false),
      icon: <SaveIcon fontSize="small" />,
    },
    {
      label: "Save Partial",
      onClick: () => updateHeaderData(true),
      icon: <SaveIcon fontSize="small" />,
    },
    ...(isMultiple
      ? [
          {
            label: "Skip & Next",
            onClick: handleSkip,
            icon: <SkipNextIcon fontSize="small" />,
          },
        ]
      : []),
    ...(stitch
      ? [
          {
            label: "Stitch",
            onClick: handleStitchOpen,
            icon: <MergeIcon fontSize="small" />,
          },
        ]
      : []),
    ...(unStitch
      ? [
          {
            label: "UnStitch",
            onClick: handleUnStitchOpen,
            icon: <CallSplitIcon fontSize="small" />,
          },
        ]
      : []),
    ...(!isWrongCropped
      ? [
          {
            label: "Mark Wrong Cropped",
            onClick: handleMarkWrongCropped,
            icon: <CampaignIcon fontSize="small" />,
            disabled: wrongCroppedLoading,
          },
        ]
      : []),
    ...(isWrongCropped
      ? [
          {
            label: "Mark Correct Cropped",
            onClick: handleMarkCorrectCropped,
            icon: <CheckCircleIcon fontSize="small" />,
            disabled: correctCroppedLoading,
          },
        ]
      : []),
    {
      label: "View Article",
      onClick: () => window.open(link, "_blank", "noopener,noreferrer"),
      icon: <OpenInNewIcon fontSize="small" />,
    },
    {
      label: articleId,
      icon: <CopyButton id={articleId} />,
    },
  ];

  return (
    <ActionGroupWrapper buttons={buttons}>
      {/* Divider before page input */}
      <Divider orientation="vertical" flexItem sx={{ opacity: 0.3 }} />

      <TextField
        size="small"
        type="number"
        placeholder="Page"
        value={pageNumber}
        onChange={(e) => setPageNumber(Number(e.target.value))}
        sx={{
          width: 100,
          "& input": {
            fontSize: "0.85rem",
            paddingY: 1,
            textAlign: "center",
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PageviewIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />

      {/* toggle for showing only client companies */}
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
          sx={{ ml: 1, fontWeight: "bold" }}
        />
      )}
    </ActionGroupWrapper>
  );
};

EditModalButtonGroup.propTypes = {
  buttonText: PropTypes.string,
  setPageNumber: PropTypes.func.isRequired,
  updateHeaderData: PropTypes.func.isRequired,
  handleSkip: PropTypes.func,
  handleStitchOpen: PropTypes.func,
  handleUnStitchOpen: PropTypes.func,
  isMultiple: PropTypes.bool,
  pageNumber: PropTypes.number.isRequired,
  link: PropTypes.string,
  articleId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isWrongCropped: PropTypes.bool,
  onMarkCroppingSuccess: PropTypes.func,
  handleShowClientCompaniesToggle: PropTypes.func,
  showOnlyClientCompanies: PropTypes.bool,
};

export default EditModalButtonGroup;
