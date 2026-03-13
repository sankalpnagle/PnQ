import axiosInstance from "../../../axiosInstanceElastic";

const sweetName = localStorage.getItem("sweetName");

// 🔄 Refresh Social Batch
export const refreshSocialBatch = async (body) => {
  try {
    const payload = {
      ...body,
      login_name: sweetName,
    };
    const response = await axiosInstance.post("/refresh/social/batch", payload);
    return response.data;
  } catch (error) {
    console.error("Error in refreshSocialBatch:", error);
    throw error;
  }
};

// 🔄 Refresh Article Batch
export const refreshArticleBatch = async (body) => {
  try {
    const payload = {
      ...body,
      login_name: sweetName,
    };
    const response = await axiosInstance.post(
      "/refresh/article/batch",
      payload
    );
    return response.data;
  } catch (error) {
    console.error("Error in refreshArticleBatch:", error);
    throw error;
  }
};

// 🔁 Refresh a Single Social Feed by ID
export const refreshSingleSocial = async (social_feed_id) => {
  try {
    const response = await axiosInstance.post(
      `/refresh/social/${social_feed_id}`
    );
    return response.data;
  } catch (error) {
    console.error(`Error in refreshSingleSocial (${social_feed_id}):`, error);
    throw error;
  }
};

// 🔁 Refresh a Single Article by ID
export const refreshSingleArticle = async (article_id) => {
  try {
    const response = await axiosInstance.post(`/refresh/article/${article_id}`);
    return response.data;
  } catch (error) {
    console.error(`Error in refreshSingleArticle (${article_id}):`, error);
    throw error;
  }
};

// 🔄 Sync Client (CBCP, CPOnline, etc.)
export const syncClient = async (body) => {
  try {
    const response = await axiosInstance.post("/sync/client", body);
    return response.data;
  } catch (error) {
    console.error("Error in syncClient:", error);
    throw error;
  }
};
