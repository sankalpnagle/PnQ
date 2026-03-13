import axios from "axios";
import axiosInstance from "../../../../axiosConfig";
import { handleApiMultiProcess } from "../../../utils/multiProcessHandler";
import { URL_OCR_SYNC } from "../../../constants/baseUrl";

export const getQc1TableDataOrCompanyWiseData = async (
  params,
  isCompanyWise,
) => {
  const response = await axiosInstance.get(
    !isCompanyWise ? `/qc1Print` : "/qc1CompanyWiseDataPrint",
    {
      params,
    },
  );

  return response;
};

export const updatePrintDetailsSummary = async (data) => {
  const response = await axiosInstance.post("/updatePrintDetailSummary", data);
  return handleApiMultiProcess(response);
};

export const getStitchedArticles = async (params) => {
  const response = await axiosInstance.get("/stitchedArticles", { params });
  return response.data?.responseData?.data?.result || [];
};

export const getSimilarArticles = async (params) => {
  const response = await axiosInstance.get("/similarArticles", { params });
  return response.data?.responseData?.data || [];
};

export const ungroupSingleArticle = async (params) => {
  const response = await axiosInstance.delete("/ungroupSingleArticle", {
    params,
  });
  return response.data;
};

export const deletePrintArticles = async (articleIds) => {
  const response = await axiosInstance.delete("/deletePrintArticles", {
    params: { articleIds: articleIds.join(",") || "" },
  });
  return response.data;
};

export const updateQc1PrintHeader = async (data) => {
  const response = await axiosInstance.post("/updateQc1PrintHeader", data);
  return response.data;
};

export const runOCR = async (data) => {
  const response = await axios.post(`${URL_OCR_SYNC}/process-image`, data);
  return response.data;
};

export const clearImageKitCache = async (data) => {
  const response = await axiosInstance.post(
    `/clearImageKitCache?imageId=${encodeURIComponent(data?.imageId)}`,
  );
  return response.data;
};

export const markAsWrongCropped = async (data) => {
  const response = await axiosInstance.post(`/markCroppingFlag`, data);
  return response.data;
};
