import axiosInstance from "../../../axiosConfig";

export const fetchAllCities = async (params) => {
  const response = await axiosInstance.get(`/fetchAllCities`, { params });
  return response.data?.responseData?.data?.result || [];
};

export const createCity = async (data) => {
  const response = await axiosInstance.post(`/createCity`, data);
  return response.data?.processStatus;
};

export const updateCity = async (data) => {
  const response = await axiosInstance.post(`/updateCity`, data);
  return response.data?.processStatus;
};

export const deleteCity = async (cityId) => {
  const response = await axiosInstance.delete(`/deleteCity?cityId=${cityId}`);
  return response.data?.processStatus;
};
