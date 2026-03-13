import axiosInstance from "../../../axiosConfig";

export const fetchAllStates = async (params) => {
  const response = await axiosInstance.get(`/fetchAllStates`, { params });
  return response.data?.responseData?.data?.result || [];
};

export const fetchAllCountries = async (params) => {
  const response = await axiosInstance.get(`/fetchAllCountries`, { params });
  return response.data?.responseData?.data?.result || [];
};
