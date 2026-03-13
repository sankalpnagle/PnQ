import axiosInstance from "../../../axiosConfig";

export const getMainData = async (activeTab, params) => {
  const endpoint = activeTab ? "/nonTaggedArticles" : "/nonTaggedSocialFeeds";

  const { data } = await axiosInstance.get(endpoint, { params });

  return data;
};
