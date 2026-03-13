import toast from "react-hot-toast";
import axiosInstance from "../../../../../../axiosConfig";

export const handleDeleteCompany = async (
  selectedRow,
  socialFeedId,
  fetchTagDetailsParent,
  showOnlyClientCompanies,
) => {
  try {
    const requestData = {
      data: [
        {
          updateType: "D",
          socialFeedId,
          companyId: selectedRow.companyId,
          companyName: selectedRow.CompanyName,
        },
      ],
      qcType: showOnlyClientCompanies ? "QCP" : "QC1",
    };
    const response = await axiosInstance.post(
      `/updateSocialFeedTagDetails`,
      requestData,
    );

    if (response.data?.processStatus.statusCode === 1) {
      await fetchTagDetailsParent();
      toast.success(response.data.processStatus.log.result.success[0]?.status, {
        position: "bottom-right",
      });
    } else {
      const errorMSG = response.data.processStatus.log.result.errors[0]?.status;
      toast.error(errorMSG);
    }
  } catch (error) {
    toast.error("Getting error.", {
      position: "bottom-right",
    });
  }
};
