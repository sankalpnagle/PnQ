import axiosInstance from "../../../../axiosConfig";

export const languageFromPublication = async (pubId) => {
  const response = await axiosInstance.get(`/languageFromPublication?publicationId=${String(pubId)}`
  );
  return response.data?.responseData?.data?.result || "";
};

export const insertPrintAdhoc = async (formData) => {
  const response = await axiosInstance.post("/addPrintAdhoc", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  let shell = response.data;
  if (shell.apiStatus.statusCode === -1) {
    return { message: shell.apiStatus.message, status: false };
  } else {
    return { message: shell.processStatus.message, status: true };
  }
};




export const resetPrintOcrStatus = async (ids = []) => {
  if (!Array.isArray(ids) || !ids.length) return;

  try {
    console.log("ids", {ids});
    // const response = await axiosInstance.post("/resetPrintOcrStatus", { ids });
    
    return true;
  } catch (error) {
    console.log("error", error);
    console.error("Failed to reset print OCR status", error);
  }
};

export const getPrintStats = async (params) => {

  const response = await axiosInstance.get("/printUploadStats", { params });
  const data = response.data?.responseData?.data || [];

  return data;
};

export const getCityDetailsFromPub = async (publicationId) => {
  const response = await axiosInstance.get(
    `/cityDetailsFromPrintPub?publicationId=${publicationId}`
  );
  return response.data?.responseData?.data || {};
};

export const getUserWisePub = async () => {
  const response = await axiosInstance.get(`/userWisePrintPublications`);
  return response.data?.responseData?.data || [];
};

export const checkPrintAdhocExists = async (params) => {
  const response = await axiosInstance.get(`/checkPrintAdhocExists`, {
    params,
  });
  return response.data?.responseData?.data || [];
};