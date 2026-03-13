import axiosInstance from "../../../axiosConfig";

export const cbcpList = async (clientId) => {
  const response = await axiosInstance.get(`/cbcp`, {
    params: { clientId },
  });

  return response.data?.responseData?.data || [];
};
export const deletePublicationCBCP = (data) => {
  const response = axiosInstance.post("/removeCbcp", data);
  return response.data;
};

export const addNewCbcp = (requestData) => {
  const response = axiosInstance.post(`/addNewCbcp`, requestData);

  return response;
};
