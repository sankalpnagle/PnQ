import { useState, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import {
  AttachFileOutlined,
  ControlCameraOutlined,
  Edit as EditIcon,
  AddCircle as AddCircleIcon,
  Merge as MergeIcon,
  CallSplit as CallSplitIcon,
  ErrorOutline as ErrorOutlineIcon,
  CheckCircle as CheckCircleIcon,
  Campaign as CampaignIcon,
  HighlightOff as HighlightOffIcon,
} from "@mui/icons-material";

import EditDialog from "./EditDialog";
import ActionGroupWrapper from "../../../@core/MUI-Core/ModernButtonGroup";
import { Box } from "@mui/material";
import useQc1ButtonPermissions from "../hook/useQc1ButtonPermissions";
import {
  markAsWrongCropped,
  updateQc1PrintHeader,
} from "../../../api/qc1/print/print";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { snack } from "../../../@core/providers/SnackProvider";

// Helper function to reset selections
const resetSelections = (setSelectedItems, setSelectionModal) => {
  setSelectedItems([]);
  setSelectionModal([]);
};

// Common onSuccess handler for mutations
const createMutationSuccessHandler = (message) => (response) => {
  snack.success(response?.message || message);
};

// Helper for validation
const validateSelection = (selectedItems, warningMessage) => {
  if (!selectedItems.length) {
    snack.warning(warningMessage);
    return false;
  }
  return true;
};

const GroupUnGroupAccordion = ({
  isShowSecondAccordion,
  buttonsPermission,
  groupLoading,
  unGroupLoading,
  handleClickGroupItems,
  handleClickUnGroupItems,
  setOpenAddCompanies,
  setStitchModalOpen,
  setUnStitchModalOpen,
  selectedItems,
  setSelectedItems,
  setSelectionModal,
}) => {
  const [multipleEditOpen, setMultipleEditOpen] = useState(false);
  const {
    groupPermission,
    unGroupPermission,
    addRemoveCompany,
    stitch,
    unStitch,
    markAdvertisement,
    unmarkAdvertisement,
  } = useQc1ButtonPermissions();

  // Mutation for marking as wrong cropped
  const { mutate: markWrongCropped, isPending: wrongCroppedLoading } =
    useApiMutation(markAsWrongCropped, {
      onSuccess: (response) => {
        createMutationSuccessHandler(
          "Articles marked as wrong cropped successfully",
        )(response);
        resetSelections(setSelectedItems, setSelectionModal);
      },
    });

  // Mutation for marking as correct cropped
  const { mutate: markCorrectCropped, isPending: correctCroppedLoading } =
    useApiMutation(markAsWrongCropped, {
      onSuccess: (response) => {
        createMutationSuccessHandler(
          "Articles marked as correct cropped successfully",
        )(response);
        resetSelections(setSelectedItems, setSelectionModal);
      },
    });

  // Mutation for marking as advertisement
  const {
    mutate: markAdvertisementMutation,
    isPending: markAdvertisementLoading,
  } = useApiMutation(updateQc1PrintHeader, {
    onSuccess: (response) => {
      createMutationSuccessHandler(
        "Articles marked as advertisement successfully",
      )(response);
      resetSelections(setSelectedItems, setSelectionModal);
    },
  });

  // Mutation for un-marking as advertisement
  const {
    mutate: unmarkAdvertisementMutation,
    isPending: unmarkAdvertisementLoading,
  } = useApiMutation(updateQc1PrintHeader, {
    onSuccess: (response) => {
      createMutationSuccessHandler(
        "Articles unmarked as advertisement successfully",
      )(response);
      resetSelections(setSelectedItems, setSelectionModal);
    },
  });

  // Memoized callback for handling cropped items
  const handleMarkWrongCropped = useCallback(() => {
    if (
      !validateSelection(
        selectedItems,
        "Please select items to mark as wrong cropped",
      )
    )
      return;
    markWrongCropped({
      articleIds: selectedItems.map((item) => item.articleId).join(","),
      type: "mark",
    });
  }, [selectedItems, markWrongCropped]);

  const handleMarkCorrectCropped = useCallback(() => {
    if (
      !validateSelection(
        selectedItems,
        "Please select items to mark as correct cropped",
      )
    )
      return;
    markCorrectCropped({
      articleIds: selectedItems.map((item) => item.articleId).join(","),
      type: "unmark",
    });
  }, [selectedItems, markCorrectCropped]);

  const handleMarkAdvertisement = useCallback(() => {
    if (
      !validateSelection(
        selectedItems,
        "Please select items to mark as advertisement",
      )
    )
      return;
    markAdvertisementMutation(
      selectedItems.map((item) => ({
        articleId: item.articleId,
        isAdvertisement: true,
      })),
    );
  }, [selectedItems, markAdvertisementMutation]);

  const handleUnmarkAdvertisement = useCallback(() => {
    if (
      !validateSelection(
        selectedItems,
        "Please select items to unmark as advertisement",
      )
    )
      return;
    unmarkAdvertisementMutation(
      selectedItems.map((item) => ({
        articleId: item.articleId,
        isAdvertisement: false,
      })),
    );
  }, [selectedItems, unmarkAdvertisementMutation]);

  // Build buttons array with useMemo before any early returns
  const buttons = useMemo(
    () => [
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
        tooltip: groupLoading ? "Loading…" : "Group Items",
        show: groupPermission,
        onClick: handleClickGroupItems,
      },
      {
        key: "ungroup",
        label: "UnGroup",
        icon: <ControlCameraOutlined fontSize="small" />,
        tooltip: unGroupLoading ? "Ungrouping…" : "UnGroup Items",
        show: unGroupPermission,
        onClick: handleClickUnGroupItems,
      },
      {
        key: "company",
        label: "Companies",
        icon: <AddCircleIcon fontSize="small" />,
        tooltip: "Add & Remove Companies",
        show: addRemoveCompany,
        onClick: () => setOpenAddCompanies(true),
      },
      {
        key: "stitch",
        label: "Stitch",
        icon: <MergeIcon fontSize="small" />,
        tooltip: "Stitch",
        show: stitch,
        onClick: () => setStitchModalOpen(true),
      },
      {
        key: "unstitch",
        label: "UnStitch",
        icon: <CallSplitIcon fontSize="small" />,
        tooltip: "UnStitch",
        show: unStitch,
        onClick: () => setUnStitchModalOpen(true),
      },
      {
        key: "wrongCropped",
        label: "Wrong Cropped",
        icon: <ErrorOutlineIcon fontSize="small" />,
        tooltip: wrongCroppedLoading ? "Marking…" : "Mark as Wrong Cropped",
        show: true,
        onClick: handleMarkWrongCropped,
      },
      {
        key: "correctCropped",
        label: "Correct Cropped",
        icon: <CheckCircleIcon fontSize="small" />,
        tooltip: correctCroppedLoading ? "Marking…" : "Mark as Correct Cropped",
        show: true,
        onClick: handleMarkCorrectCropped,
      },
      {
        key: "markAdvertisement",
        label: "Mark Advertisement",
        icon: <CampaignIcon fontSize="small" />,
        tooltip: markAdvertisementLoading ? "Marking…" : "Mark Advertisement",
        show: markAdvertisement,
        onClick: handleMarkAdvertisement,
      },
      {
        key: "unmarkAdvertisement",
        label: "Unmark Advertisement",
        icon: <HighlightOffIcon fontSize="small" />,
        tooltip: unmarkAdvertisementLoading
          ? "Unmarking…"
          : "Unmark Advertisement",
        show: unmarkAdvertisement,
        onClick: handleUnmarkAdvertisement,
      },
    ],
    [
      groupLoading,
      groupPermission,
      handleClickGroupItems,
      unGroupLoading,
      unGroupPermission,
      handleClickUnGroupItems,
      addRemoveCompany,
      stitch,
      unStitch,
      wrongCroppedLoading,
      handleMarkWrongCropped,
      correctCroppedLoading,
      handleMarkCorrectCropped,
      markAdvertisement,
      markAdvertisementLoading,
      handleMarkAdvertisement,
      unmarkAdvertisement,
      unmarkAdvertisementLoading,
      handleUnmarkAdvertisement,
      setOpenAddCompanies,
      setStitchModalOpen,
      setUnStitchModalOpen,
    ],
  );

  if (!isShowSecondAccordion) return null;

  return (
    <Box mt={1}>
      <ActionGroupWrapper buttons={buttons.filter((btn) => btn.show)} />

      <EditDialog
        open={multipleEditOpen}
        setOpen={setMultipleEditOpen}
        row={null}
        rowNumber={0}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        setSelectionModal={setSelectionModal}
        isMultiple
        buttonsPermission={buttonsPermission}
      />
    </Box>
  );
};

GroupUnGroupAccordion.propTypes = {
  isShowSecondAccordion: PropTypes.bool.isRequired,
  buttonsPermission: PropTypes.object,
  groupLoading: PropTypes.bool.isRequired,
  unGroupLoading: PropTypes.bool.isRequired,
  handleClickGroupItems: PropTypes.func.isRequired,
  handleClickUnGroupItems: PropTypes.func.isRequired,
  selectedItems: PropTypes.array.isRequired,
  setOpenAddCompanies: PropTypes.func.isRequired,
  setStitchModalOpen: PropTypes.func.isRequired,
  setUnStitchModalOpen: PropTypes.func.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  setSelectionModal: PropTypes.func,
};

export default GroupUnGroupAccordion;
