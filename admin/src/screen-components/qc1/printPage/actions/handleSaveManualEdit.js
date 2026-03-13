import toast from "react-hot-toast";
import axiosInstance from "../../../../../axiosConfig";

export const handleSaveManualEdit = async (
  unsavedChangesRef,
  setSaveLoading,
  setHasUnsavedRows,
  gridData,
  fetchListArticleByQC1Print,
  setGridData,
  qcType
) => {
  const changedRows = unsavedChangesRef.current.unsavedRows;
  const rowsBeforeChange = unsavedChangesRef.current.rowsBeforeChange;

  if (Object.keys(changedRows).length === 0) {
    toast.error("No changes found.");
    return;
  }

  const changedRowIds = Object.keys(changedRows);

  try {
    setSaveLoading(true);

    const requestData = Object.keys(changedRows).map((rowId) => {
      const newRow = changedRows[rowId];
      const oldRow = rowsBeforeChange[rowId];
      const request_data = {
        articleId: newRow.main_id,
      };

      if (oldRow.headline !== newRow.headline) {
        request_data.headlines = newRow.headline;
      }
      if (oldRow.head_summary !== newRow.head_summary) {
        request_data.headSummary = newRow.head_summary;
      }
      if (oldRow.journalist !== newRow.journalist) {
        request_data.journalist = newRow.journalist;
      }
      if (oldRow.text !== newRow.text) {
        request_data.text = newRow.text;
      }

      return request_data;
    });

    const response = await axiosInstance.post(
      qcType === "QCP" ? `/updateQc1PrintHeader` : "updateArticleHeader",
      qcType === "QCP" ? requestData : { data: requestData, qcType }
    );

    if (response.data.processStatus.statusCode === 1) {
      const updateStatus =
        qcType === "QCP"
          ? response.data.processStatus.logData.result.success[0]?.updateStatus
          : response.data.processStatus.log.success[0]?.updateStatus;

      toast.success(updateStatus);

      unsavedChangesRef.current.unsavedRows = {};
      unsavedChangesRef.current.rowsBeforeChange = {};
      setHasUnsavedRows(false);
      const filteredArray = gridData.filter(
        (item) => !changedRowIds.includes(item.id)
      );
      fetchListArticleByQC1Print();
      setGridData(filteredArray);
      setHasUnsavedRows(false);
    } else {
      toast.error("Something went wrong, please try again.");
    }
  } catch (error) {
    toast.error("Something went wrong.");
  } finally {
    setSaveLoading(false);
  }
};
