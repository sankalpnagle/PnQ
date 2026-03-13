import axiosInstance from "../../../axiosConfig";

export const generateSSOToken = async () => {
  try {
    const response = await axiosInstance.post(`/generateSSoToken`, {}, {});
    return response.data;
  } catch (error) {
    console.error("Error generating SSO token:", error);
    throw error;
  }
};
