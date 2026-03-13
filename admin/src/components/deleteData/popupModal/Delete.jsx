import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Button,
} from "@mui/material";

//**  third party imports
import PropTypes from "prop-types";
import { Fragment, useState } from "react";
import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";
import DeleteConfirmationDialog from "../../../@core/DeleteConfirmationDialog";

const Delete = ({
  open,
  setOpen,
  selectedArticles = [],
  setSelectedArticles,
  qc2PrintTableData = [],
  setQc2PrintTableData,
}) => {
  const [openDelete, setOpenDelete] = useState(false);
  const handleClose = () => {
    setOpen(false);
  };
  const deleteOpen = () => setOpenDelete(true);
  const deleteClose = () => setOpenDelete(false);

  const onDelete = async () => {
    try {
      const data = selectedArticles.map((a) => ({
        updateType: "D",
        socialFeedId: a.socialFeedId,
        companyId: a.companyId,
      }));
      const requestData = {
        data,
        qcType: "QC2",
      };
      const response = await axiosInstance.post(
        `updateSocialFeedTagDetails`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(
          response.data.processStatus.log.result.success[0]?.status
        );
        setSelectedArticles([]);
        const updatedTableData = qc2PrintTableData.filter(
          (item) =>
            !selectedArticles.some(
              (article) =>
                article.socialFeedId === item.socialFeedId &&
                article.companyId === item.companyId
            )
        );

        // Update the table data
        setQc2PrintTableData(updatedTableData);
        deleteClose();
        setOpen(false);
      }
    } catch (error) {
      toast.error("Error while deleting records.");
    }
  };
  return (
    <Fragment>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this articles? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleClose}
            color="primary"
            size="small"
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={deleteOpen}
            color="error"
            autoFocus
            size="small"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      <DeleteConfirmationDialog
        open={openDelete}
        onClose={deleteClose}
        onDelete={onDelete}
      />
    </Fragment>
  );
};

Delete.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  selectedArticles: PropTypes.array.isRequired,
  setSelectedArticles: PropTypes.func.isRequired,
  qc2PrintTableData: PropTypes.array.isRequired,
  setQc2PrintTableData: PropTypes.func.isRequired,
};

export default Delete;
