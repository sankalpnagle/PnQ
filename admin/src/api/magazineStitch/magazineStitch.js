import axiosInstance from "../../../axiosConfig";

export const stitchArticle = async (payload) => {
  const response = await axiosInstance.post("/stitchArticle", payload);
  return response.data;
};

export const getStitchedArticles = async (articleId) => {
  const response = await axiosInstance.get("/stitchedArticles", {
    params: { articleId },
  });
  return response.data;
};

export const unstitchArticles = async ({
  parentId,
  childIds,
  parentArticleDate,
}) => {
  const response = await axiosInstance.delete("/unstitchArticles", {
    params: {
      parentId,
      childIds,
      parentArticleDate,
    },
  });
  return response.data;
};
