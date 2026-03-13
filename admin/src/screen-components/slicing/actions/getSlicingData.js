import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

export const getSlicingData = async (
  mediaType,
  companyId,
  setLoading,
  setFetchAfterSave
) => {
  try {
    setLoading(true);
    const params = {
      mediaType,
    };
    if (companyId) params.companyId = companyId;
    const response = await axiosInstance.get("/slicingData", {
      params,
    });
    return response.data.responseData.data.result || [];
  } catch (error) {
    toast.error("Something went wrong", error);
  } finally {
    setLoading(false);
    setFetchAfterSave(false);
  }
};
