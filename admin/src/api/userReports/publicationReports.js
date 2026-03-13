import axiosInstance from "../../../axiosConfig";

export const getPublicationReports = async (params) => {
  const response = await axiosInstance.get(`/publicationWiseReports`, {
    params,
  });
  return response.data?.responseData?.data || {};
};
