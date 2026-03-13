import { snack } from "../../../../../@core/providers/SnackProvider";
import axiosInstance from "../../../../../../axiosConfig";

export const handleSubmit = async (
  isSkip,
  isPartial,
  socialFeedId,
  formItems,
  headerData,
  isMultipleArticles,
  rowNumber,
  rowData,
  setOpen,
  setFormItems,
  setSelectedItems,
  setSelectionModal,
  setRowNumber,
  setRow,
  isFiltered,
  handleClose,
  articleIds,
  setSelectedCompanies
) => {
  try {
    const data = { updateType: "U", socialFeedId };

    if (formItems.headline !== headerData?.headline) {
      data.headline = formItems.headline;
    }
    if (formItems.summary !== headerData?.summary) {
      data.summary = formItems.summary;
    }
    if (formItems.journalist !== headerData?.author) {
      data.author = formItems.journalist;
    }

    if (formItems.tag !== headerData?.tag && !null) {
      data.tag = formItems.tag;
    }

    if (formItems.classification !== headerData?.classification && !null) {
      data.classification = formItems.classification;
    }

    const requestData = {
      data: [
        {
          updateType: "U",
          socialFeedId,
          headline: formItems.headline,
          summary: formItems.summary,
          author: formItems.journalist,
          tag: formItems.tag,
          classification: formItems.classification,
        },
      ],
      qcType: isPartial ? "QCP" : "QC1",
    };
    const response = await axiosInstance.post(
      `/updateSocialFeedHeader`,
      requestData
    );

    if (response.data?.processStatus.statusCode === 1) {
      snack.success(
        response.data.processStatus.log.result.success[0]?.updateStatus
      );

      //  first case (if article is last article then close the modal)
      if (rowNumber === rowData.length - 1) {
        setOpen(false);
        setFormItems({
          headline: "",
          summary: "",
          journalist: "",
          tag: "",
          classification: "",
        });
        setRowNumber(0);
        setRow(null);
        snack.info("This is the last article.");
      }
      // for multiple articles
      if (isMultipleArticles) {
        if ((rowNumber || 0) === rowData.length - 1) {
          setOpen(false);
          setFormItems({
            headline: "",
            summary: "",
            journalist: "",
            tag: "",
            classification: "",
          });
          setSelectedItems([]);
          setSelectionModal([]);
          setRowNumber(0);
          setRow(null);
        }

        setRowNumber((prev) => prev + 1);
        return;
      }

      // if articles are not filtered
      if (!isFiltered) {
        setFormItems({
          headline: "",
          summary: "",
          journalist: "",
          tag: "",
          classification: "",
        });
        setRowNumber((prev) => prev + 1);
        return;
      }

      //  partial articles
      if (isPartial) {
        handleClose();
      }
      isSkip && handleClose();

      // multiple cases (filtered , multiple articles)
      if (isFiltered) {
        setFormItems({
          headline: "",
          summary: "",
          journalist: "",
          tag: "",
          classification: "",
        });
        setRowNumber((prevRowNumber) => {
          const currentIndex = articleIds.indexOf(prevRowNumber);

          const nextIndex = (currentIndex + 1) % articleIds.length;
          const nextArticleId = articleIds[nextIndex];

          return nextArticleId;
        });
      } else if (isMultipleArticles) {
        if ((Number(rowNumber) || 0) === rowData.length - 1) {
          setOpen(false);
        }

        setRowNumber((prev) => prev + 1);
        return;
      } else {
        if (rowNumber < rowData.length - 1) {
          setFormItems({
            headline: "",
            summary: "",
            journalist: "",
            tag: "",
            classification: "",
          });
          setSelectedCompanies([]);
        } else {
          snack.success("This is the last article.");
          handleClose();
        }
      }
    } else {
      const errorMSG = response.data.processStatus.log.result.errors[0]?.status;
      snack.error(errorMSG);
    }
  } catch (error) {
    snack.error("Something went wrong.");
  }
};
