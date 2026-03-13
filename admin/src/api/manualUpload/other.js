import axiosInstance from "../../../axiosConfig";

export const getPublicationFromUrl = async (text) => {
  const response = await axiosInstance.get(
    `/getPublicationFromUrl?url=${text}`
  );
  return response;
};

export const addSocialFeedManual = async (requestData) => {
  const response = await axiosInstance.post(
    `/addSocialFeedManual`,
    requestData
  );
  return response.data.processStatus;
};
