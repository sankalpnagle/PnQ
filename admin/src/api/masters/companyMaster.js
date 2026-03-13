import axiosInstance from "../../../axiosConfig";

export const updateCompanyMaster = async (data) => {
  const response = await axiosInstance.post(`/updateCompanyMaster`, data);
  return response.data.processStatus.message;
};

export const getCompanyMaster = async (params) => {
  const response = await axiosInstance.get(`/companyMaster`, { params });
  return response.data.responseData.data;
};

export const companyDetail = async (companyId) => {
  const response = await axiosInstance.get(
    `/companyDetail?companyId=${encodeURIComponent(companyId)}`
  );
  return response.data.responseData;
};

// Dropdown data API functions
export const getCompanyMasterDDL = async (listType) => {
  const response = await axiosInstance.get(
    `/companyMasterDdl?listType=${listType}`
  );
  return response.data.responseData.data;
};

// Delete companies API function
export const deleteCompanies = async (companyIds) => {
  const companyInfo = {
    companyId: companyIds.join(","),
  };
  const requestData = { companyInfo, updateType: "D" };
  const response = await axiosInstance.post(
    `/updateCompanyMaster`,
    requestData
  );
  return response.data;
};
