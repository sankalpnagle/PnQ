import axiosInstance from "../../axiosConfig";

export const fetchClientData = async () => {
  const { data } = await axiosInstance.get("/common/clientList");
  return data?.responseData?.data || [];
};
export const fetchCityData = async () => {
  const { data } = await axiosInstance.get("/common/cityList");
  return data?.responseData?.data?.result || [];
};

export const fetchPubGroupData = async () => {
  const { data } = await axiosInstance.get("/common/publicationGroupList");
  return data?.responseData?.data || [];
};

export const fetchCompanyData = async (clientId) => {
  const { data } = await axiosInstance.get(
    `/common/companyList?clientId=${clientId}`
  );
  return data?.responseData?.data?.result || [];
};
export const fetchAllCompanyData = async () => {
  const { data } = await axiosInstance.get(
    `/common/companyList?clientId=${""}`
  );
  return data?.responseData?.data?.result || [];
};
export const fetchUsersData = async () => {
  const { data } = await axiosInstance.get(`/qcUsersList`);
  return data?.responseData?.data || [];
};

export const fetchCategoryData = async () => {
  const { data } = await axiosInstance.get(`/common/categoryList`);
  return data?.responseData?.data?.result || [];
};

export const fetchSubcategoryData = async () => {
  const { data } = await axiosInstance.get(`/common/subcategoryList`);
  return data?.responseData?.data?.result || [];
};

export const fetchLanguageData = async () => {
  const { data } = await axiosInstance.get(`/common/languageList`);
  return data?.responseData?.data?.result[0]?.languageList || [];
};

export const fetchPublicationGroupData = async () => {
  const { data } = await axiosInstance.get(`/common/publicationGroupList`);
  return data.responseData?.data || [];
};

export const fetchPublicationData = async (publicationGroupId) => {
  const { data } = await axiosInstance.get(
    `/common/publicationPrintList?pubGroupId=${publicationGroupId}`
  );
  return data.responseData?.data?.result || [];
};
export const fetchPublicationOnlineData = async () => {
  const { data } = await axiosInstance.get(`/onlinePublicationList`);
  return data.responseData?.data?.result || [];
};

export const fetchPublicationPrintData = async () => {
  const { data } = await axiosInstance.get(`/publicationPrintList`);
  return data.responseData?.data?.result || [];
};

export const fetchSubjectData = async () => {
  const { data } = await axiosInstance.get(`/common/reportingSubjects`);
  return data.responseData?.data?.result || [];
};

export const fetchTonesData = async () => {
  const { data } = await axiosInstance.get(`/common/reportingTones`);
  return data.responseData?.data?.result || [];
};

export const fetchProminenceData = async () => {
  const { data } = await axiosInstance.get(`/common/prominences`);
  return data.responseData?.data?.result || [];
};

// mailer api

export const fetchMailerLogicData = async () => {
  const { data } = await axiosInstance.get(`/mailerLogicDDL`);
  return data.responseData?.data?.fieldList || [];
};

export const fetchMailerFormatData = async (logicId) => {
  const { data } = await axiosInstance.get(
    `/mailerFormatDDL?logicId=${logicId}`
  );
  return data.responseData?.data || [];
};

export const fetchClientGroupData = async () => {
  const { data } = await axiosInstance.get(`/clientGroupsDDL`);
  return data.responseData?.data || [];
};

export const fetchStateData = async () => {
  const { data } = await axiosInstance.get(`/getStates`);
  return data.responseData?.data || [];
};
