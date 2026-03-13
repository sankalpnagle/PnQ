import axiosInstance from "../../../axiosInstanceElastic";

export const getBooleanPreview = async (params) => {
  const { query, limit = 50, include_content = false } = params;
  const response = await axiosInstance.post("/boolean/espreview/query", {
    query,
    limit,
    include_content,
  });
  return response.data || {};
};

export const deleteMultipleBoolean = async (companyId) => {
  const response = await axiosInstance.delete(`/boolean/company/${companyId}`);

  return response.data || {};
};

export const uploadBoolean = async (payload) => {
  const response = await axiosInstance.post("boolean/upload", payload);
  return response.data;
};
