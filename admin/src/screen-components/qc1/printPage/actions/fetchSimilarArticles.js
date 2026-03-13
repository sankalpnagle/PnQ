import axiosInstance from "../../../../../axiosConfig";

export const fetchSimilarArticles = async (articleId) => {
  const urlFetchSimilarArticles = `/similarArticles?parentId=${articleId}`;
  try {
    const response = await axiosInstance.get(urlFetchSimilarArticles);
    return response.data.responseData.data || [];
  } catch (error) {
    console.error("Error fetching similar articles:", error);
    return [];
  }
};
