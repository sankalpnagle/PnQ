import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

export const deleteSlice = async (slicingId) => {
  try {
    const response = await axiosInstance.delete("/deleteSingleSlicing", {
      params: { slicingId },
    });
    return response.data;
  } catch (error) {
    toast.error("Error while deleting slice");
  }
};
