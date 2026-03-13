import toast from "react-hot-toast";
import axiosInstance from "../../../../../../axiosConfig";

export const handleAddCompany = async (
  selectedCompanies,
  companiesArray,
  socialFeedTagDetails,
  setAddLoading,
  socialFeedId,
  feedDate,
  setSelectedCompanies,
  fetchTagDetailsParent
) => {
  if (!selectedCompanies.length) {
    toast.error("No company selected.");
    return;
  }
  const selectedFullCompanies = companiesArray.filter((first) =>
    selectedCompanies.some((second) => first.companyId === second)
  );

  const existingCompany = selectedFullCompanies.find((selectedCompany) =>
    socialFeedTagDetails.some(
      (tagDetail) => tagDetail.companyId === selectedCompany.companyId
    )
  );

  if (existingCompany) {
    toast.error(`Company "${existingCompany.companyName}" is already present.`);
    return;
  }
  try {
    setAddLoading(true);
    const dataToSend = selectedFullCompanies.map((i) => ({
      updateType: "I",
      socialFeedId,
      feedDate,
      companyId: i.companyId,
      companyName: i.companyName,
    }));
    const requestData = {
      data: dataToSend,
      qcType: "QC1",
    };
    const response = await axiosInstance.post(
      `updateSocialFeedTagDetails`,
      requestData
    );
    if (response.status === 200) {
      setSelectedCompanies([]);
      fetchTagDetailsParent();
      toast.success("Company added.", {
        position: "bottom-right",
      });
    }
  } catch (error) {
    toast.error("Something went wrong", {
      position: "bottom-right",
    });
  } finally {
    setAddLoading(false);
  }
};
