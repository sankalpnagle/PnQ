import axiosInstance from "../../../axiosConfig";
import { formatMediaDate } from "../../utils/formatMediaDate";

export const addNewClient = async (client) => {
  const response = await axiosInstance.post("/addNewClient", client);
  return response.data.processStatus;
};

export const getClientMaster = async ({
  searchText,
  fromDate,
  toDate,
  isActive,
  companyIds,
}) => {
  const params = {};
  if (searchText) params.searchText = searchText;
  if (fromDate) params.fromDate = formatMediaDate(fromDate, "print");
  if (toDate) params.toDate = formatMediaDate(toDate, "print");
  if (isActive)
    params.isActive =
      (isActive === "Active" && "Y") || (isActive === "In Active" && "N");
  if (companyIds && companyIds.length > 0) {
    params.companyIds = companyIds.join(",");
  }

  const response = await axiosInstance.get("/clientMaster", { params });

  return response.data;
};

export const removeCompaniesFromSelectedClients = async (
  clientIds,
  companyIds
) => {
  const params = {
    clientIds: clientIds.join(","),
    companyIds: companyIds.join(","),
  };
  const response = await axiosInstance.delete("/deleteBasketCompanies", {
    params,
  });
  return response.data;
};

export const deleteClients = async (clientIds = []) => {
  const params = {
    clientIds: clientIds.join(","),
  };

  const response = await axiosInstance.delete("/removeClient", { params });

  return response.data;
};

export const getClientSettings = async (clientId) => {
  const response = await axiosInstance.get(
    `/clientSettings?clientId=${clientId}`
  );
  return response.data.responseData.data;
};

export const getSectionOrder = async (clientId) => {
  const response = await axiosInstance.get(
    `/sectionOrder?clientId=${clientId}`
  );
  return response.data.responseData.data;
};

export const updateClientSettings = async (requestData) => {
  return await axiosInstance.post("/updateClientSettings", requestData);
};

// Dropdown data API functions
export const getMailerFormatDDL = async (logicId) => {
  const response = await axiosInstance.get(
    `/mailerFormatDDL?logicId=${logicId}`
  );
  return response.data.responseData.data;
};

export const getOnlineClustersDDL = async () => {
  const response = await axiosInstance.get(`/clustersDDL?clusterType=online`);
  return response.data.responseData.data;
};

export const getPrintClustersDDL = async () => {
  const response = await axiosInstance.get(`/clustersDDL?clusterType=print`);
  return response.data.responseData.data;
};
