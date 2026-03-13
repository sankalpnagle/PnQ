import axiosInstance from "../../../../axiosConfig";
import { handleApiMultiProcess } from "../../../utils/multiProcessHandler";

export const getQc1OnlineTableDataOrCompanyWiseData = async (
  params,
  isCompanyWise
) => {
  const response = await axiosInstance.get(
    !isCompanyWise ? `/qc1Online` : "/qc1CompanyWiseDataOnline",
    {
      params,
    }
  );

  return response;
};

export const updateOnlineDetailsSummary = async (data) => {
  const response = await axiosInstance.post(
    "/updateSocialFeedDetailSummary",
    data
  );
  return handleApiMultiProcess(response);
};


export const updateSocialFeedHeader = async (data) => {
  const response = await axiosInstance.post("/updateSocialFeedHeader", data);
  return response;
};