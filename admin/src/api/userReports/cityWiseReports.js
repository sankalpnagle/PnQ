import axiosInstance from "../../../axiosConfig";

export const getCityWiseReports = async (params) => {
  const response = await axiosInstance.get(`/cityWiseReports`, { params });
  return response.data?.responseData?.data || {};
};
