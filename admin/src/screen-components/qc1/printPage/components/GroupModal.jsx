import PropTypes from "prop-types";
import { Box, Paper, Typography } from "@mui/material";
import Button from "../../../../components/custom/Button";
import StitchModal from "./StitchModal";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../../@core/MUI-Core/BaseToolBar";

const GroupModal = ({
  openGroupModal,
  setOpenGroupModal,
  selectedItems = [],
  screen,
  selectionModelForGroup,
  setSelectionModelForGroup,
  stitchOrUnStitch,
}) => {
  const handleGroupModalClose = () => {
    setOpenGroupModal(false);
  };

  const handleSelectionChange = (newSelection) => {
    if (newSelection.length > 1) {
      // Select the last item in the new selection
      setSelectionModelForGroup([newSelection[newSelection.length - 1]]);
      // setArticleId(newSelection[0]);
    } else {
      setSelectionModelForGroup(newSelection);
    }
  };

  const columns = [
    // { field: "id", headerName: "ID", width: 70 },
    { field: "headline", headerName: "Headline", width: 300, editable: true },
    {
      field: "publication",
      headerName: "Publication",
      width: 200,
      editable: true,
    },
  ];

  const rows = selectedItems.map((item) => ({
    id: screen === "online" ? item.socialFeedId : item.articleId,
    headline: item?.articleData?.headlines,
    publication:
      screen === "online" ? item.publication : item.publicationInfo.name,
  }));

  // * stitch modal
  const [modalOpen, setModalOpen] = useState(false);
  const [stitchUnStitch, setStitchUnStitch] = useState({
    stitch: Boolean(stitchOrUnStitch === "stitch"),
    unStitch: Boolean(stitchOrUnStitch === "unStitch"),
  });
  const [pageNumber, setPageNumber] = useState(null);
  const [parent, setParent] = useState({
    articleId: null,
    articleDate: null,
    pageNumber: null,
  });

  useEffect(() => {
    if (!selectionModelForGroup.length) return;

    const selectedParentId = selectionModelForGroup[0];
    const parentDetail = selectedItems.find(
      (item) => item.articleId === selectedParentId
    );

    if (parentDetail) {
      setParent({
        articleId: parentDetail.articleId,
        articleDate: parentDetail.articleInfo?.articleDate ?? "",
        pageNumber: parentDetail.articleData?.pageNumber ?? "",
      });
    }
  }, [selectionModelForGroup, selectedItems]);

  const buttonName = stitchOrUnStitch === "stitch" ? "stitch" : "unStitch";
  const handleStitchUnStitchOpen = () => {
    if (!selectionModelForGroup.length) {
      return toast.error("Please select a article.");
    }
    setModalOpen(!modalOpen);
  };

  return (
    <>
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
            <Button btnText="Cancel" onClick={handleGroupModalClose} />
            <Button btnText={buttonName} onClick={handleStitchUnStitchOpen} />
          </span>
        </Typography>
        <Box sx={{ height: 400, width: "100%", mt: 1 }}>
          <BaseDataGrid
            rows={rows}
            columns={columns}
            checkboxSelection
            rowSelectionModel={selectionModelForGroup}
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
            slots={{ toolbar: BaseToolbar }}
          />
        </Box>
      </BaseSlideModal>
      <StitchModal
        open={modalOpen}
        setOpen={setModalOpen}
        articleId={parent.articleId}
        articleDate={parent.articleDate}
        isStitch={stitchUnStitch.stitch}
        isUnStitch={stitchUnStitch.unStitch}
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
        setIsMinimized={() => {}}
        fetchTagDetails={() => {}}
        parentPageNumber={parent.pageNumber}
      />
    </>
  );
};

GroupModal.propTypes = {
  openGroupModal: PropTypes.bool.isRequired,
  setOpenGroupModal: PropTypes.func.isRequired,
  selectedItems: PropTypes.array.isRequired,
  screen: PropTypes.string.isRequired,
  selectionModelForGroup: PropTypes.array.isRequired,
  setSelectionModelForGroup: PropTypes.func.isRequired,
  stitchOrUnStitch: PropTypes.string.isRequired,
};

export default GroupModal;
