import axiosInstance from "../../../../axiosConfig";

export const getDumpData = async (endpoint, params) => {
  const response = await axiosInstance.get(endpoint, { params });
  return response.data.responseData.data || [];
};
