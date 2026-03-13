import axiosInstance from "../../../axiosConfig";

export const getClientMailerConfig = (clientId) => {
  const params = {
    clientId,
    configName: "default",
  };
  return axiosInstance.get(`/clientMailerConfig`, { params });
};

export const updateClientMailerConfig = (data) => {
  return axiosInstance.post(`/updateClientMailerConfig`, data);
};

export const getClientCities = async (params) => {
  return axiosInstance.get(`/fetchClientCities`, { params });
};

export const addClientCities = (data) => {
  return axiosInstance.post(`/addClientCities`, data);
};

export const removeClientCities = (data) => {
  return axiosInstance.post(`/removeClientCities`, data);
};
