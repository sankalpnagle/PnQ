import axiosInstance from "../../../../axiosConfig";

/**
 * Fetch tagged companies for print articles
 * @param {Object} params - Query parameters
 * @param {string} params.articleIds - Comma-separated article IDs
 * @returns {Promise} API response
 */
export const getTaggedCompaniesPrint = async (params) => {
  const response = await axiosInstance.get("/taggedCompaniesPrint", { params });
  return response;
};

/**
 * Fetch tagged companies for online articles
 * @param {Object} params - Query parameters
 * @param {string} params.socialFeedIds - Comma-separated social feed IDs
 * @returns {Promise} API response
 */
export const getTaggedCompaniesOnline = async (params) => {
  const response = await axiosInstance.get("/taggedCompaniesOnline", { params });
  return response;
};

/**
 * Tag companies to print articles
 * @param {Object} data - Request data
 * @param {Array<string>} data.articleIds - Array of article IDs
 * @param {Array<string>} data.companyIds - Array of company IDs
 * @returns {Promise} API response
 */
export const tagCompanyToArticles = async (data) => {
  const response = await axiosInstance.post("/tagCompanyToArticles", data);
  return response;
};

/**
 * Tag companies to online articles (social feeds)
 * @param {Object} data - Request data
 * @param {Array<string>} data.socialFeedIds - Array of social feed IDs
 * @param {Array<string>} data.companyIds - Array of company IDs
 * @returns {Promise} API response
 */
export const tagCompanyToSocialFeeds = async (data) => {
  const response = await axiosInstance.post("/tagCompanyToSocialFeeds", data);
  return response;
};

/**
 * Remove/modify company from print articles
 * @param {Object} params - Query parameters
 * @param {string} params.systemArticleIds - Comma-separated article IDs
 * @param {string} params.companyId - Company ID to remove
 * @param {string} params.qcType - QC type (e.g., "QC1")
 * @returns {Promise} API response
 */
export const modifyCompanyPrint = async (params) => {
  const response = await axiosInstance.delete("/modifyCompanyPrint", {
    params,
  });
  return response;
};

/**
 * Remove/modify company from online articles
 * @param {Object} params - Query parameters
 * @param {string} params.socialFeedIds - Comma-separated social feed IDs
 * @param {string} params.companyId - Company ID to remove
 * @param {string} params.qcType - QC type (e.g., "QC1")
 * @returns {Promise} API response
 */
export const modifyCompanyOnline = async (params) => {
  const response = await axiosInstance.delete("/modifyCompanyOnline", {
    params,
  });
  return response;
};

/**
 * Remove multiple companies from print articles
 * @param {Object} params - Query parameters
 * @param {string} params.articleIds - Comma-separated article IDs
 * @param {string} params.companyIds - Comma-separated company IDs
 * @param {string} params.qcType - QC type (e.g., "QC1")
 * @returns {Promise} API response
 */
export const removeCompanyPrint = async (params) => {
  const response = await axiosInstance.delete("/removeCompanyPrint", {
    params,
  });
  return response;
};

/**
 * Remove multiple companies from online articles
 * @param {Object} params - Query parameters
 * @param {string} params.socialFeedIds - Comma-separated social feed IDs
 * @param {string} params.companyIds - Comma-separated company IDs
 * @param {string} params.qcType - QC type (e.g., "QC1")
 * @returns {Promise} API response
 */
export const removeCompanyOnline = async (params) => {
  const response = await axiosInstance.delete("/removeCompanyOnline", {
    params,
  });
  return response;
};

