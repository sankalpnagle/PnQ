import axiosInstance from "../../../../../../axiosConfig";

export const fetchTagDetails = async (
  setSocialFeedTagDetailsLoading,
  socialFeedId,
  setSocialFeedTagDetails,
  showOnlyClientCompanies,
  clientId,
) => {
  try {
    setSocialFeedTagDetailsLoading(true);
    const params = new URLSearchParams({ socialFeedId });
    if (showOnlyClientCompanies) {
      params.append("clientId", clientId);
    }
    const tagDetailsResponse = await axiosInstance.get(`/qc1OnlineDetails`, {
      params,
    });

    if (tagDetailsResponse.data.responseData.statusCode === 1) {
      const tagDetails = tagDetailsResponse.data.responseData.data || [];
      const sortedTagDetails = tagDetails.sort((a, b) =>
        a.companyName.localeCompare(b.companyName),
      );
      setSocialFeedTagDetails(
        Array.isArray(sortedTagDetails) ? sortedTagDetails : [],
      );
    }
  } catch (error) {
    console.log(error.message);
  } finally {
    setSocialFeedTagDetailsLoading(false);
  }
};
