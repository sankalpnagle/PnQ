import axiosInstance from "../../../axiosConfig";

export const getErrorList = async (params) => {
  const response = await axiosInstance.get(`/downloadErrorList`, {
    params,
  });
  return response;
};
