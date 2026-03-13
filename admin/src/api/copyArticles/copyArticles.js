import axiosInstance from "../../../axiosConfig";

export const copyArticlesData = async (params) => {
  const response = await axiosInstance.get(`/copyArticlesData`, {
    params,
  });

  return response.data.responseData;
};

export const getSelectedCopyPublications = async (params) => {
  const response = axiosInstance.get(`/selectedCopyPublications`, {
    params,
  });

  return (await response).data.responseData;
};

export const generateCopyArticles = async (articles) => {
  const requestData = {
    articles,
  };
  const response = await axiosInstance.post(
    `/generateCopyArticles`,
    requestData
  );

  return response.data.processStatus;
};
