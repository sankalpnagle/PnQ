import axiosInstance from "../../../axiosConfig";
import axiosInstanceJobServer from "../../../axiosJobServer";

export const getClientWiseClusters = async (clientId) => {
  if (!clientId) return [];
  const response = await axiosInstance.get("/clientWiseMailerCluster", {
    params: { clientId },
  });
  return response?.data?.responseData?.data || [];
};

export const updateClientWiseMailerCluster = async (payload) => {
  const response = await axiosInstance.post(
    "/updateClientWiseMailerCluster",
    payload
  );
  return response?.data;
};

export const createClientWiseMailerCluster = async (payload) => {
  console.log("create payload", payload);
  const response = await axiosInstance.post(
    "/createClientWiseMailerCluster",
    payload
  );
  return response?.data;
};

export const getMailerArticles = async (payload) => {
  const response = await axiosInstanceJobServer.post(
    "/getMailerArticles",
    payload
  );
  return response?.data;
};

export const updateArticleWithLatestClustering = async (payload) => {
  const response = await axiosInstance.put(
    "/updateArticleWithLatestClustering",
    payload
  );
  return response?.data;
};
