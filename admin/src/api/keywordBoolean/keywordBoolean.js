import axiosInstance from "../../../axiosConfig";
import axiosInstanceElastic from "../../../axiosInstanceElastic";
export const getCompanyBooleans = async (params) => {
  const response = await axiosInstance.get("/keywordBoolean", { params });
  return response.data?.responseData?.data || [];
};

export const removeCompanyKeywords = async (companyId) => {
  const response = await axiosInstance.delete(
    `/removeCompanyKeywords?companyId=${encodeURIComponent(companyId)}`,
  );
  return response.data;
};

export const deleteBooleanKeywords = async (companyId) => {
  const response = await axiosInstance.delete(
    `/deleteBooleanKeywords?companyId=${encodeURIComponent(companyId)}`,
  );
  return response.data;
};

export const fetchCompanyKeywords = async (companyId) => {
  const response = await axiosInstance.get(
    `/companyKeywords?companyId=${encodeURIComponent(companyId)}`,
  );
  const responseData = response.data?.responseData || {};
  const data = responseData?.data || {};
  // Merge both levels — data fields + top-level responseData fields (wildCards, versions etc.)
  return {
    ...data,
    wildCards: data.wildCards || responseData.wildCards || [],
    versions: data.versions || responseData.versions || [],
  };
};

export const addNewBoolean = async (reqData) => {
  const response = await axiosInstance.post("/newBoolean", reqData);
  return response.data;
};

export const translateBoolean = async (requestData) => {
  const response = await axiosInstanceElastic.post(
    "/boolean/query/translate",
    requestData,
  );
  return response.data || {};
};

export const updateWildcards = async (companyId, wildCards, booleanId) => {
  console.log("=== updateWildcards ===", companyId, wildCards, booleanId);
  const response = await axiosInstance.post("/changeBoolean", {
    companyId,
    wildCards,
    type: "wildCards",
    booleanId,
  });
  return response.data;
};

export const saveVersion = async (companyId) => {
  const response = await axiosInstance.post("/changeBoolean", {
    companyId,
  });
  return response.data;
};
