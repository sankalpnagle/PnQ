import { useState } from "react";
import { Box } from "@mui/material";
import PropTypes from "prop-types";
import { styled } from "@mui/system";
import GroupUnGroupModal from "../onlinePage/Group&Ungroup";
import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";
import { AttachFileOutlined } from "@mui/icons-material";
import ActionGroupWrapper from "../../../@core/MUI-Core/ModernButtonGroup";

const GroupAccordion = ({
  selectedItems,
  setSelectedItems,
  setSelectionModal,
  setFetchAfterGroup,
}) => {
  // * grouping modal
  const [openGroupModal, setOpenGroupModal] = useState(false);

  // * un-group selected items
  const [unGroupLoading, setUnGroupLoading] = useState(false);
  const handleUnGroup = async () => {
    if (selectedItems.length !== 1) {
      return toast.error("Please select exactly one item");
    }
    const parentId = selectedItems[0]?.articleId;
    const articleType = selectedItems[0]?.articleType;
    try {
      setUnGroupLoading(true);
      const requestData = {
        parentId,
        articleType,
      };
      const response = await axiosInstance.post(
        `/printOnlineSimilar/ungroupArticles`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success("Articles ungrouped successfully.");
        setSelectedItems([]);
        setSelectionModal([]);
        setFetchAfterGroup(true);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUnGroupLoading(false);
    }
  };

  const buttons = [
    {
      key: "group",
      label: "Group",
      icon: <AttachFileOutlined fontSize="small" />,
      tooltip: "group",
      show: true,
      onClick: () => setOpenGroupModal(true),
    },
    {
      key: "group",
      label: unGroupLoading ? "loading" : "Un-Group",
      icon: <AttachFileOutlined fontSize="small" />,
      tooltip: "ungroup",
      show: true,
      onClick: handleUnGroup,
    },
  ];

  return (
    <>
      <StyledBox>
        <ActionGroupWrapper buttons={buttons.filter((btn) => btn.show)} />
      </StyledBox>
      <GroupUnGroupModal
        openGroupModal={openGroupModal}
        setOpenGroupModal={setOpenGroupModal}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        setSelectionModal={setSelectionModal}
        groupOrUnGroup="group"
        fetchMainData={() => {}}
        setFetchAfterGroup={setFetchAfterGroup}
        isSimilarScreen
      />
    </>
  );
};

const StyledBox = styled(Box)({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 2,
});
GroupAccordion.propTypes = {
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  setFetchAfterGroup: PropTypes.func.isRequired,
};
export default GroupAccordion;
