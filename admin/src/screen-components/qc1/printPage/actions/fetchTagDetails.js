import axiosInstance from "../../../../../axiosConfig";

export const fetchTagDetailsChild = async (
  setArticleTagDetailsLoading,
  articleId,
  setArticleTagDetails,
  clientId,
  showOnlyClientCompanies,
) => {
  try {
    setArticleTagDetailsLoading(true);
    const params = new URLSearchParams({ articleId });
    if (clientId && showOnlyClientCompanies) {
      params.append("clientId", clientId);
    }
    const tagDetailsResponse = await axiosInstance.get(
      `/qc1PrintDetails?${params.toString()}`,
    );
    if (tagDetailsResponse.data.responseData.statusCode === 1) {
      const sortedTagDetails =
        tagDetailsResponse.data.responseData.data.result.sort((a, b) => {
          const aName = a.companyName || "";
          const bName = b.companyName || "";
          return aName.localeCompare(bName);
        });
      tagDetailsResponse.data.responseData.data.result.sort((a, b) => {
        const aName = a.companyName || "";
        const bName = b.companyName || "";
        return aName.localeCompare(bName);
      });

      setArticleTagDetails(sortedTagDetails || []);
    }
  } catch (error) {
    console.log(error.message);
  } finally {
    setArticleTagDetailsLoading(false);
  }
};
