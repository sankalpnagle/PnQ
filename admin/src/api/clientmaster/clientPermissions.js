import axiosInstance from "../../../axiosConfig";

export const getClientPermissions = async (clientId) => {
  const response = await axiosInstance.get(
    `/clientPermissions?clientId=${clientId}`
  );
  return response.data.responseData.data;
};

export const updateClientSettings = async (data) => {
  const response = await axiosInstance.post("/updateClientSettings", data);
  return response;
};
