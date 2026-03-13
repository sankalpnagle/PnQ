import axiosInstanceJobServer from "../../../axiosJobServer";
import axiosInstance from "../../../axiosConfig";

export const checkStatus = async (clientId) => {
  const response = await axiosInstanceJobServer.get(
    `/checkStatus?clientId=${clientId}`
  );

  const { status, message } = response.data.result || {};
  return { status, message };
};

export const previewMail = async (clientId, fromDate, toDate, { mailerLogic, mailerFormat } = {}) => {
  const payload = {
    clientId,
    requestEntity: "both",
    searchCriteria: {
      fromDate,
      toDate,
    },
  };
  if (mailerLogic) payload.mailerLogic = mailerLogic;
  if (mailerFormat) payload.mailerFormat = mailerFormat;

  const response = await axiosInstanceJobServer.post(`/previewMail`, payload);
  const { htmlContent } = response.data || {};
  // const { htmlContent } = response || {};

  return { htmlContent };
};

export const sendMail = async (
  clientId,
  clientName,
  fromDate,
  toDate,
  entityType,
  mailType
) => {
  const response = await axiosInstanceJobServer.post(`/sendMail`, {
    clientId,
    clientName,
    fromDate,
    toDate,
    entityType,
    mailType,
  });
  return response.status;
};

export const deleteClustered = async (payload) => {
  try {
    const response = await axiosInstanceJobServer.post(
      `/deleteClusteredArticles`,
      {
        clientId: payload.clientId,
        articleIds: payload.articleIds,
      }
    );

    return response.data;
  } catch (error) {
    // Check if it's a connection error (server not running)
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      const networkError = new Error(
        "Cannot connect to job server. Please ensure the job server is running, or check if the endpoint should be on a different server."
      );
      networkError.originalError = error;
      throw networkError;
    }

    throw error;
  }
};

export const insertArticleToAiMailer = async (payload) => {
  try {
    const response = await axiosInstance.post(
      `/insertArticleToAiMailer`,
      payload
    );
    return response.data;
  } catch (error) {
    // Check if it's a connection error (server not running)
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      const networkError = new Error(
        "Cannot connect to job server. Please ensure the job server is running."
      );
      networkError.originalError = error;
      throw networkError;
    }

    throw error;
  }
};

export const reassignArticleRelationship = async (payload) => {
  try {
    const response = await axiosInstance.put(
      `/reassignArticleRelationship`,
      payload
    );
    return response.data;
  } catch (error) {
    // Check if it's a connection error (server not running)
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      const networkError = new Error(
        "Cannot connect to job server. Please ensure the job server is running."
      );
      networkError.originalError = error;
      throw networkError;
    }

    throw error;
  }
};
