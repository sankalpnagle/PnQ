import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

export const addOnlineSlice = async (requestData, setAddUpdateLoading) => {
  try {
    setAddUpdateLoading(true);
    const response = await axiosInstance.post(
      `/addSingleOnlineSlicing`,
      requestData
    );
    return response.data;
  } catch (error) {
    toast.error("Error while updating", error.message);
  } finally {
    setAddUpdateLoading(false);
  }
};
