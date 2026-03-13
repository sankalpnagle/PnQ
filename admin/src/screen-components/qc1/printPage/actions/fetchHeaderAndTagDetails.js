import axiosInstance from "../../../../../axiosConfig";

export const fetchHeaderAndTagDetailsChild = async (
  setArticleTagDetailsLoading,
  articleId,
  setHeaderData,
  setFormItems,
) => {
  try {
    setArticleTagDetailsLoading(true);

    const headerResponse = await axiosInstance.get(
      `qc1PrintHeader?articleId=${articleId}`,
    );
    if (headerResponse.data.responseData.statusCode === 1) {
      const headerData = headerResponse.data.responseData.data.result || {};
      setHeaderData(headerData);
      setFormItems({
        headline: headerData.headline || "",
        summary: headerData.summary || "",
        journalist: headerData.journalist || "",
        page: headerData.pageNumber || "",
        articleSummary: headerData.articleSummary || "",
        isAdvertisement: headerData.isAdvertisement || false,
        isWrongCropped: headerData.isWrongCropped || false,
      });
    }
  } catch (error) {
    console.log(error.message);
  } finally {
    setArticleTagDetailsLoading(false);
  }
};
