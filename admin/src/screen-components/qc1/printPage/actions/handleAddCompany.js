import toast from "react-hot-toast";
import axiosInstance from "../../../../../axiosConfig";
import { formatMediaDate } from "../../../../utils/formatMediaDate";

export const handleAddCompanyChild = async (
  selectedCompanies,
  companiesArray,
  articleTagDetails,
  setAddCompanyLoading,
  articleId,
  articleDate,
  setSelectedCompanies,
  fetchTagDetails,
  showOnlyClientCompanies,
) => {
  if (!selectedCompanies.length) {
    toast.error("No company selected.", {
      position: "bottom-right",
    });
    return;
  }
  const selectedFullCompanies = companiesArray.filter((first) =>
    selectedCompanies.some((second) => first.companyId === second),
  );

  const existingCompany = selectedFullCompanies.find((selectedCompany) =>
    articleTagDetails.some(
      (tagDetail) => tagDetail.companyId === selectedCompany.companyId,
    ),
  );

  if (existingCompany) {
    toast(`Company "${existingCompany.companyName}" is already present.`, {
      position: "bottom-right",
    });
    return;
  }

  try {
    setAddCompanyLoading(true);
    const dataToSend = selectedFullCompanies.map((i) => ({
      updateType: "I",
      articleId,
      articleDate: formatMediaDate(articleDate, "yyyy-MM-dd"),
      companyId: i.companyId,
      companyName: i.companyName,
    }));
    const request_data = {
      data: dataToSend,
      qcType: showOnlyClientCompanies ? "QCP" : "QC1",
    };
    const response = await axiosInstance.post(
      `updateArticleTagDetails`,
      request_data,
    );
    if (response.data.processStatus.statusCode === 1) {
      setSelectedCompanies([]);
      fetchTagDetails();
      toast.success(
        `${response.data.processStatus.log.result.success.length} Records inserted.`,
        {
          position: "bottom-right",
        },
      );
    } else {
      toast.error("Something wrong try again.", {
        position: "bottom-right",
      });
    }
  } catch (error) {
    console.log(error);
    toast.error("Something went wrong.", {
      position: "bottom-right",
    });
  } finally {
    setAddCompanyLoading(false);
  }
};
