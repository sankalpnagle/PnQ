import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

export const addPrintSlice = async (requestData) => {
  try {
    const response = await axiosInstance.post(`/addSingleSlicing`, requestData);
    return response.data;
  } catch (error) {
    toast.error("Error while updating", error.message);
  }
};
