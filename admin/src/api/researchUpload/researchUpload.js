import sync from "../../../axiosInstanceElastic";
import axiosInstance from "../../../axiosConfig";

// Validate File Social
export const validateFileSocial = async (formData) => {
  const response = await sync.post("/validate/social", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// Validate File Print
export const validateFilePrint = async (formData) => {
  const response = await sync.post("/validate/print", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

// Upload Print
export const uploadPrint = async (formData) => {
  const response = await axiosInstance.post(
    "/updateResearchDataJobDetails",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return response.data;
};

// Get Upload Status
export const getUploadStatus = async (jobId) => {
  const response = await sync.get(`/charts/upload/status/${jobId}`);
  return response.data;
};
