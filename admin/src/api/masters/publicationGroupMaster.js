import axiosInstance from "../../../axiosConfig";

export const getSinglePubGroupData = async (pubGroupId) => {
  const response = await axiosInstance.get(
    `/singlePubGroupData?pubGroupId=${pubGroupId}`
  );
  return response.data.responseData.data;
};

export const addUpdatePublicationGroup = async (endpoint, data) => {
  const response = await axiosInstance.post(endpoint, data);
  return response.data.processStatus;
};
