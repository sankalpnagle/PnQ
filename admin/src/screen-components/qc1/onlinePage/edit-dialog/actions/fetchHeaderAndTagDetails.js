import axiosInstance from "../../../../../../axiosConfig";

export const fetchHeaderAndTagDetails = async (
  setSocialFeedTagDetailsLoading,
  socialFeedId,
  setHeaderData,
  setFormItems
) => {
  try {
    setSocialFeedTagDetailsLoading(true);

    const headerResponse = await axiosInstance.get(
      `qc1OnlineHeader?socialFeedId=${socialFeedId}`
    );

    if (headerResponse.data.responseData.statusCode === 1) {
      const headerData = headerResponse.data.responseData.data || {};
      setHeaderData(headerData);
      setFormItems({
        headline: headerData?.headline,
        summary: headerData?.summary,
        journalist: headerData?.author,
        tag: headerData?.tags,
        classification: headerData?.classification,
      });
    }
  } catch (error) {
    console.log(error.message);
  } finally {
    setSocialFeedTagDetailsLoading(false);
  }
};
