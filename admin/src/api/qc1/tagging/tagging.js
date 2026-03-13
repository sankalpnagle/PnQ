import axiosInstance from "../../../../axiosConfig";

export const getClientTags = async (clientId) => {
  const response = await axiosInstance.get("/getClientTags", {
    params: { clientId },
  });
  return response.data?.responseData?.data || [];
};

export const addTagsToArticles = async (requestData) => {
  const response = await axiosInstance.post("/addTagsToArticles", requestData);
  return response.data?.responseData?.data || [];
};

export const deleteTagsFromClientMaster = async (requestData) => {
  const response = await axiosInstance.post(
    "/deleteTagsFromClientMaster",
    requestData
  );
  return response.data?.responseData?.data || [];
};
