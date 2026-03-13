import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

export const getSingleSlice = async (sliceId, mediaType, setLoading) => {
  try {
    setLoading(true);
    const params = {
      sliceId,
      mediaType,
    };
    const response = await axiosInstance.get(`/singleSlice`, { params });
    return response.data;
  } catch (error) {
    toast.error("Error while getting slice data.");
  } finally {
    setLoading(false);
  }
};
