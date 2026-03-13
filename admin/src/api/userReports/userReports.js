import axiosInstance from "../../../axiosConfig";

export const getUserReports = async (params) => {
  const response = await axiosInstance.get(`/userQCReports`, { params });
  return response.data?.responseData?.data || {};
};
