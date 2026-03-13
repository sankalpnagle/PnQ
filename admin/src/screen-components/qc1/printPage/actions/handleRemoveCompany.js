import toast from "react-hot-toast";
import axiosInstance from "../../../../../axiosConfig";

export const handleRemoveCompanyChild = async (
  selectedRow,
  setRemoveCompanyLoading,
  articleId,
  fetchTagDetails,
  showOnlyClientCompanies,
) => {
  try {
    setRemoveCompanyLoading(true);
    const request_data = {
      data: [
        {
          updateType: "D",
          articleId,
          companyId: selectedRow?.companyId,
        },
      ],
      qcType: showOnlyClientCompanies ? "QCP" : "QC1",
    };
    const response = await axiosInstance.post(
      `updateArticleTagDetails`,
      request_data,
    );
    if (response.data.processStatus.statusCode === 1) {
      toast.success(response.data.processStatus.log.result?.success[0].status, {
        position: "bottom-right",
      });
      fetchTagDetails();
    } else {
      toast.error("Something wrong try again.", {
        position: "bottom-right",
      });
    }
  } catch (error) {
    toast.error("Something went wrong.", {
      position: "bottom-right",
    });
  } finally {
    setRemoveCompanyLoading(false);
  }
};
