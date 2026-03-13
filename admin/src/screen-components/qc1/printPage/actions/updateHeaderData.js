import axiosInstance from "../../../../../axiosConfig";
import { snack } from "../../../../@core/providers/SnackProvider";

export const updateHeaderDataChild = async (
  isPartial,
  setUpdateHeaderLoading,
  articleId,
  formItems,
  headerData,
  isMultiple,
  selectedItems,
  setSelectedItems,
  setFormItems,
  setActiveArticle,
  setSelectionModal,
  setOpen
) => {
  try {
    setUpdateHeaderLoading(true);
    const data = {
      articleId,
    };

    if (formItems.headline !== headerData.headline) {
      data.headlines = formItems.headline;
    }
    if (formItems.summary !== headerData.summary) {
      data.headSummary = formItems.summary;
    }
    if (formItems.journalist !== headerData.journalist) {
      data.journalist = formItems.journalist;
    }
    if (formItems.page !== headerData.pageNumber) {
      data.pageNumber = Number(formItems.page);
    }
    if (formItems.articleSummary !== headerData.articleSummary) {
      data.articleSummary = formItems.articleSummary;
    }

    if (formItems.isAdvertisement !== headerData.isAdvertisement) {
      data.isAdvertisement = formItems.isAdvertisement;
    }

    const request_data = {
      data: [data],
      // qcType: "QC1",
    };

    if (!isPartial) {
      request_data.qcType = "QC1";
    }
    const dataToSend = isPartial ? [data] : request_data;

    const endpoint = isPartial ? "updateQc1PrintHeader" : "updateArticleHeader";

    const response = await axiosInstance.post(endpoint, dataToSend);
    if (response.data.processStatus.statusCode === 1) {
      if (isMultiple) {
        const filteredItems = selectedItems.filter(
          (i) => i.articleId !== articleId
        );
        setSelectedItems(filteredItems || []);
        setFormItems({
          headline: "",
          summary: "",
          journalist: "",
          page: "",
          articleSummary: "",
        });
        let toastMessage = "Data updated successfully.";
        snack.success(toastMessage);
        if (filteredItems.length > 0) {
          const currentIndex = selectedItems.findIndex(
            (i) => i.id === articleId
          );
          const nextArticle = filteredItems[currentIndex] || filteredItems[0];
          setActiveArticle(nextArticle);
        } else {
          setActiveArticle(null);
          setSelectionModal([]);
        }
      } else {
        snack.success("Data updated.");
        setOpen(false);
      }
    }
  } catch (error) {
    snack.error("Something went wrong.");
  } finally {
    setUpdateHeaderLoading(false);
  }
};
