import axiosInstance from "../../../axiosConfig";

export const checkRecord = async (url, date, companyIds) => {
  const response = await axiosInstance.get(`/checkSocialFeedExist`, {
    params: { url, date, companyIds },
  });
  return response;
};

export const processBulkUpload = async (url, date, companyIds) => {
  const requestData = { url, date };
  if (companyIds) {
    requestData.companyIds = companyIds;
  }
  const response = await axiosInstance.post(`/processBulkUpload`, requestData);
  return response;
};

export const bypassScrapping = async (requestData) => {
  const response = await axiosInstance.post(`/bypassScrapping`, requestData);
  return response;
};
