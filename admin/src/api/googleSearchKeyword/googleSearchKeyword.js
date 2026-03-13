import axiosInstance from "../../../axiosConfig";

export const getAllGoogleSearchKeywords = async (params) => {
  const response = await axiosInstance.get("/getAllGoogleSearchKeywords", {
    params,
  });
  return response.data;
};

export const getGoogleSearchKeywordById = async (keywordId) => {
  const response = await axiosInstance.get(
    `/getGoogleSearchKeywordById/${keywordId}`
  );
  return response.data?.responseData?.data || {};
};

export const addGoogleSearchKeyword = async (reqData) => {
  const response = await axiosInstance.post("/addGoogleSearchKeyword", reqData);
  return response.data;
};

export const updateGoogleSearchKeyword = async (keywordId, reqData) => {
  const response = await axiosInstance.put(
    `/updateGoogleSearchKeyword/${keywordId}`,
    reqData
  );
  return response.data;
};

export const deleteMultipleGoogleSearchKeywords = async (reqData) => {
  const response = await axiosInstance.delete(
    "/deleteMultipleGoogleSearchKeywords",
    { data: reqData }
  );
  return response.data;
};
