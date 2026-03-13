import axiosInstance from "../../../../axiosConfig";

export const insertOnlineAdhoc = async (requestData) => {
  const response = await axiosInstance.post("/insertOnlineAdhoc", requestData);
  return response.data;
};

export const getOnlineStats = async (params) => {
  const response = await axiosInstance.get("/uploadStats", { params });
  return response.data?.responseData?.data || [];
};

export const checkExist = async (link) => {
  const response = axiosInstance.get(
    `/checkAdhocSocialFeedExist?articleLink=${encodeURIComponent(link)}`,
  );
  return response;
};

// New: accept multiple links via POST body { links: [...] }
export const checkExistMultiple = async (links) => {
  const response = await axiosInstance.post("/checkAdhocSocialFeedExist", {
    links,
  });
  return response;
};
