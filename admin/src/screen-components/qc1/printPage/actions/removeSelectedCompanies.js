import toast from "react-hot-toast";
import axiosInstance from "../../../../../axiosConfig";

export const removeSelectedCompaniesChild = async (
  setRemoveMultipleLoading,
  articleId,
  selectionModel,
  setSelectionModal,
  fetchTagDetails,
  showOnlyClientCompanies,
) => {
  try {
    setRemoveMultipleLoading(true);
    const params = {
      articleIds: articleId,
      companyIds: selectionModel.join(","),
      qcType: showOnlyClientCompanies ? "QCP" : "QC1",
    };
    const response = await axiosInstance.delete(`/removeCompanyPrint`, {
      params,
    });
    if (response.data.processStatus.statusCode === 1) {
      toast.success(response.data.processStatus.log.success[0]?.status);
      setSelectionModal([]);
      fetchTagDetails();
    }
  } catch (error) {
    toast.error("Error removing companies:", error.message);
  } finally {
    setRemoveMultipleLoading(false);
  }
};
