// * this component is getting using in qc1 online and print online similar articles
import PropTypes from "prop-types";
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Button,
  CircularProgress,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { DataGrid } from "@mui/x-data-grid";
import { useState } from "react";
import toast from "react-hot-toast";
import CustomTextField from "../../../@core/CutsomTextField";
import { CopyToClipboard } from "react-copy-to-clipboard";
import axiosInstance from "../../../../axiosConfig";
import LinearIndeterminate from "../../../@core/LinearProgressBar";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";

const GroupUnGroupModal = ({
  openGroupModal,
  setOpenGroupModal,
  selectedItems = [],
  setSelectedItems,
  setSelectionModal,
  fetchMainData,
  setFetchAfterGroup,
  isSimilarScreen,
}) => {
  const isArticleId = Boolean(selectedItems[0]?.articleId);
  const handleGroupModalClose = () => {
    setOpenGroupModal(false);
  };

  const [selectionModelForGroup, setSelectionModelForGroup] = useState([]);
  const [headlineForGroup, setHeadlineForGroup] = useState("");

  const handleSelectionChange = (newSelection) => {
    if (newSelection.length > 1) {
      setSelectionModelForGroup([newSelection[newSelection.length - 1]]);
    } else {
      setSelectionModelForGroup(newSelection);
    }
  };

  const columns = [
    {
      field: "copy",
      headerName: "Copy",
      width: 100,
      renderCell: (params) => (
        <CopyToClipboard text={JSON.stringify(params.row.headline)}>
          <IconButton
            aria-label=""
            onClick={() => setHeadlineForGroup(params.row.headline)}
          >
            <ContentCopyIcon />
          </IconButton>
        </CopyToClipboard>
      ),
    },
    { field: "headline", headerName: "Headline", width: 300 },
    {
      field: "publication",
      headerName: "Publication",
      width: 200,
    },
  ];

  const rows = selectedItems.map((item) => ({
    id: item._id || item.socialFeedId,
    headline: item.headline || item.feedData.headlineSnippet,
    publication: item.publicationName || item.publicationInfo.name,
    publicationId: item.publicationId || item.publicationInfo.id,
    date: item.articleDate || item.feedData.feedDateTime,
  }));

  const [groupLoading, setGroupLoading] = useState(false);
  const handleGroup = async () => {
    if (!selectionModelForGroup.length) {
      toast.error("Please select parent article.");
      return;
    }

    if (!headlineForGroup) {
      toast.error("Please select headline.");
      return;
    }
    const parentId = selectionModelForGroup[0];
    const childrenIds =
      selectedItems.map((item) => ({
        childId: item._id,
        articleType: item.articleType,
        publicationId: item.publicationId,
        publicationName: item.publicationName,
        date: item.articleDate,
      })) || [];
    const parentArticleType = selectedItems.find(
      (i) => i.articleId === parentId
    )?.articleType;

    const filteredChildrenIds = childrenIds.filter(
      (item) => item.childId !== parentId
    );

    try {
      setGroupLoading(true);

      const request_data = {
        parentId: parentId,
        children: filteredChildrenIds,
        headline: headlineForGroup,
        articleType: parentArticleType,
      };
      const requestDataForOnline = {
        parentId: parentId,
        headline: headlineForGroup,
        childIds: selectedItems
          .filter((i) => i.socialFeedId !== parentId)
          .map((i) => i.socialFeedId),
      };
      const response = await axiosInstance.post(
        isSimilarScreen
          ? `/printOnlineSimilar/groupArticles`
          : "/groupSimilarSocialFeeds",
        isSimilarScreen ? request_data : requestDataForOnline
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.log.success[0]?.status);
        setOpenGroupModal(false);
        setHeadlineForGroup("");
        setSelectionModelForGroup([]);
        setSelectedItems([]);
        setSelectionModal([]);
        isArticleId ? setFetchAfterGroup(true) : fetchMainData();
      } else {
        toast.error(response.data.apiStatus.message);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setGroupLoading(false);
    }
  };

  return (
    <BaseSlideModal
      open={openGroupModal}
      onClose={handleGroupModalClose}
      height={"80vh"}
    >
      <Typography component={Paper} px={1} py={1}>
        Parent Article&apos;s Association
      </Typography>
      <Typography
        component={"div"}
        display={"flex"}
        justifyContent={"space-between"}
        px={1}
        py={1}
      >
        <span>Basic Details</span>
        <span className="flex gap-1">
          <Button
            size="small"
            variant="outlined"
            onClick={handleGroupModalClose}
          >
            Cancel
          </Button>
          <Button
            size="small"
            variant={groupLoading ? "outlined" : "contained"}
            onClick={handleGroup}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            disabled={groupLoading}
          >
            {groupLoading && <CircularProgress size={"1em"} />}Save
          </Button>
        </span>
      </Typography>
      <CustomTextField
        value={headlineForGroup}
        setValue={setHeadlineForGroup}
        type={"text"}
        placeholder={"Headline"}
        isMediumSize
      />
      {groupLoading && <LinearIndeterminate />}
      <Box sx={{ height: 400, width: "100%", mt: 1 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSize={5}
          rowsPerPageOptions={[5]}
          checkboxSelection
          rowSelectionModel={selectionModelForGroup}
          disableRowSelectionOnClick
          onRowSelectionModelChange={(ids) => {
            handleSelectionChange(ids);
          }}
          sx={{
            "& .MuiDataGrid-columnHeaders": {
              fontSize: "0.875rem",
            },
            "& .MuiDataGrid-cell": {
              fontSize: "0.9em",
            },
          }}
        />
      </Box>
    </BaseSlideModal>
  );
};

GroupUnGroupModal.propTypes = {
  openGroupModal: PropTypes.bool.isRequired,
  setOpenGroupModal: PropTypes.func.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  selectedItems: PropTypes.array.isRequired,
  fetchMainData: PropTypes.func.isRequired,
  setFetchAfterGroup: PropTypes.func,
  isSimilarScreen: PropTypes.bool,
};

export default GroupUnGroupModal;
