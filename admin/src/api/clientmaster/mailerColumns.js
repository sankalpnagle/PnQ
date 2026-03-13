import axiosInstance from "../../../axiosConfig";

export const addMailerColumns = async (data) => {
  const response = await axiosInstance.post("/addMailerColumns", data);
  return response.data;
};

export const getMailerColumns = async (clientId) => {
  const response = await axiosInstance.get(
    `/fetchMailerColumns?clientId=${clientId}`
  );
  return response.data;
};
