import axiosInstance from "../../../axiosConfig";
import { handleApiMultiProcess } from "../../utils/multiProcessHandler";

export const getBacktrackStatus = async (data) => {
  const response = await axiosInstance.post("/backtrack-status", data);
  return handleApiMultiProcess(response);
};

export const updateBacktrackStatus = async (data) => {
  const response = await axiosInstance.post("/update-backtrack-status", data);
  return handleApiMultiProcess(response);
};

export const getCompanyBacktrackHistory = async (params) => {
  const response = await axiosInstance.get("/company-backtrack-history", {
    params,
  });
  return handleApiMultiProcess(response);
};

