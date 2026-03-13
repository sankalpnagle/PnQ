import axiosInstance from "../../../axiosConfig";

export const uploadTVArticles = async (data) => {
  const response = await axiosInstance.post("/uploadTVArticles", data);
  return response.data;
};
