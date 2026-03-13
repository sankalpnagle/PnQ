import axiosInstance from "../../../axiosConfig";
import axiosInstanceElastic from "../../../axiosInstanceElastic";

export const getBackTrack = async (params) => {
  const response = await axiosInstance.get("/backtrack", { params });
  return response.data?.responseData?.data || [];
};

export const runBackTrack = async (data) => {
  const response = await axiosInstanceElastic.post("/backtracking/run", data);
  return response.data;
};

