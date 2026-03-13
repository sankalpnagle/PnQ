import toast from "react-hot-toast";
import { updateSocialFeedHeader } from "../../../../api/qc1/online/online";

export const handleSaveManualEditedCells = async (
  changedRows,
  setSaveLoading,
  rowsBeforeChange,
  unsavedChangesRef,
  fetchTableData,
  setHasUnsavedRows,
  qcType
) => {
  if (Object.keys(changedRows).length === 0) {
    toast.error("No changes found.");
    return;
  }

  try {
    setSaveLoading(true);

    const requestData = Object.keys(changedRows).map((rowId) => {
      const newRow = changedRows[rowId];
      const oldRow = rowsBeforeChange[rowId];
      const request_data = {
        socialFeedId: newRow.socialFeedId,
      };

      if (oldRow.headline !== newRow.headline) {
        request_data.headline = newRow.headline;
      }
      if (oldRow.summary !== newRow.summary) {
        request_data.summary = newRow.summary;
      }
      if (oldRow.journalist !== newRow.journalist) {
        request_data.author = newRow.journalist;
      }
      if (oldRow.text !== newRow.text) {
        request_data.text = newRow.text;
      }

      return request_data;
    });
    const data = {
      data: requestData,
      qcType,
    };
    const response = await updateSocialFeedHeader(data);
    if (response.data.processStatus.statusCode === 1) {
      toast.success(
        response.data.processStatus.log.result.success[0]?.updateStatus
      );
      unsavedChangesRef.current.unsavedRows = {};
      unsavedChangesRef.current.rowsBeforeChange = {};
      fetchTableData();
      setHasUnsavedRows(false);
    } else {
      toast.error("Something wrong try again.");
    }
  } catch (error) {
    console.log(error);

    toast.error("Something went wrong.");
  } finally {
    setSaveLoading(false);
  }
};
