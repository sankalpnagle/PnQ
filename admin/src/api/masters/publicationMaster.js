import axiosInstance from "../../../axiosConfig";

export const getPublicationMaster = async () => {
  const endpoint = "/publicationMaster";
  const response = await axiosInstance.get(`${endpoint}`);
  return response.data.responseData.data;
};

export const getPublicationInfo = async (screen, publicationId) => {
  const endpoint =
    screen === "print" ? "/publicationInfo" : "/publicationInfoOnline";
  const response = await axiosInstance.get(
    `${endpoint}?publicationId=${publicationId}`
  );
  return response.data.responseData.data;
};

export const updatePublicationInfo = async (screen, data) => {
  const endpoint =
    screen === "print"
      ? "/updatePublicationInfo"
      : "/updateOnlinePublicationInfo";
  const response = await axiosInstance.post(endpoint, data);
  return response.data.processStatus;
};

export const getPublicationDetails = async (screen, publicationId) => {
  const endpoint =
    screen === "print" ? "/publicationDetails" : "/publicationDetailsOnline";
  const response = await axiosInstance.get(
    `${endpoint}?publicationId=${publicationId}`
  );
  return response.data.responseData.data;
};

export const updatePublicationDetails = async (screen, data) => {
  const endpoint =
    screen === "print"
      ? "/updatePublicationDetails"
      : "/updateOnlinePublicationDetails";
  const response = await axiosInstance.post(endpoint, data);
  return response;
};
