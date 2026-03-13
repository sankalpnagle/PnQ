import axiosInstance from "../../../axiosConfig";

export const getResearchData = async () => {
  const response = await axiosInstance.get(`/researchDataJobDetails`);
  return response.data.responseData.data.result || [];
};

export const updateResearchData = async (formData) => {
  const response = await axiosInstance.post(
    `/updateResearchDataJobdetails`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response;
};
