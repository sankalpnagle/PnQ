import axiosInstance from "../../../axiosConfig";

export const getOnlinePublications = async (clientId) => {
  const response = await axiosInstance.get(
    `/clientPublicationOnline?clientId=${clientId}`
  );

  return response.data.responseData.data || [];
};

export const fetchClusters = async (params) => {
  const response = await axiosInstance.get(`/clusterData`, { params });
  return response.data.responseData.data.pubGroups || [];
};

export const addNewPublications = async (requestData) => {
  const response = await axiosInstance.post(
    `/addOnlineClientPublication`,
    requestData
  );

  return response.data;
};

export const removeOnlinePublications = async (data) => {
  const response = await axiosInstance.post(
    `/removeOnlineClientPublication`,
    data
  );

  return response.data.processStatus;
};

export const updateCluster = async (requestData) => {
  const response = await axiosInstance.post(
    "/updateClientSettings",
    requestData
  );

  return response.data.processStatus;
};

export const refreshOnlineCluster = async (requestData) => {
  const response = await axiosInstance.post(
    `/refreshOnlineClientPublications`,
    requestData
  );

  return response.data.processStatus;
};
