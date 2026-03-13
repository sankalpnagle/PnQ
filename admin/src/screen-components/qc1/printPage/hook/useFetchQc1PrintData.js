/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback } from "react";
import { addPropertyIfConditionIsTrue } from "../../../../utils/addProprtyIfConditiontrue";
import {
  mapBinaryToYesNoAll,
  mapYesNoAllToBinary,
  replaceImageWithPdf,
} from "../../utils/utils";
import { formatMediaDate } from "../../../../utils/formatMediaDate";
import { handleApiResponse } from "../../../../utils/responseHandler";
import { getQc1TableDataOrCompanyWiseData } from "../../../../api/qc1/print/print";
import { snack } from "../../../../@core/providers/SnackProvider";

const useFetchListArticleByQC1Print = (
  setGridData,
  setGridDataLoading,
  unsavedChangesRef,
  selectedClient,
  fromDate,
  toDate,
  withCategory,
  articleId,
  systemArticleId,
  uploadFromDate,
  uploadToDate,
  category,
  graph,
  pageNumber,
  photo,
  pubType,
  publication,
  publicationGroup,
  qc1By,
  qc1Done,
  selectedCity,
  selectedCompanies,
  selectedLanguages,
  stitched,
  tv,
  isContinued,
  isNoCompany,
  searchKeyword,
  bodySearch,
  textInclude,
  setSummaryWise,
  withChildren,
  selectedTags,
  selectedPubCategory,
  isAdvertisement,
  isWrongCropped,
  qc3Status,
) => {
  const fetchListArticleByQC1Print = useCallback(
    async (myClient, myDate, isFetchCompanyWise = false) => {
      const with_category = withCategory === 0 ? "N" : "Y";

      try {
        if (!fromDate && !toDate && !uploadFromDate && !uploadToDate) {
          snack.warning("Please select date.");
          return;
        }

        const dateCaseOne = (fromDate && !toDate) || (toDate && !fromDate);
        const dateCaseTwo =
          (uploadFromDate && !uploadToDate) ||
          (uploadToDate && !uploadFromDate);

        if (dateCaseOne || dateCaseTwo) {
          snack.warning("Please select date combo.");
          return;
        }

        const params = {};
        addPropertyIfConditionIsTrue(
          params,
          myClient?.clientId || selectedClient,
          "clientId",
          myClient?.clientId || selectedClient,
        );
        addPropertyIfConditionIsTrue(
          params,
          fromDate,
          "fromDate",
          fromDate && formatMediaDate(myDate?.startDate || fromDate, "print"),
        );
        addPropertyIfConditionIsTrue(
          params,
          toDate,
          "toDate",
          toDate && formatMediaDate(myDate?.endDate || toDate, "print"),
        );
        addPropertyIfConditionIsTrue(
          params,
          selectedCompanies.length > 0,
          "companyId",
          selectedCompanies.join(","),
        );
        addPropertyIfConditionIsTrue(
          params,
          articleId !== "",
          "articleId",
          replaceImageWithPdf(articleId),
        );
        addPropertyIfConditionIsTrue(
          params,
          systemArticleId !== "",
          "systemArticleIds",
          systemArticleId,
        );
        addPropertyIfConditionIsTrue(
          params,
          withCategory !== "",
          "withCategory",
          with_category,
        );
        addPropertyIfConditionIsTrue(
          params,
          withChildren !== "",
          "withChildren",
          withChildren,
        );
        addPropertyIfConditionIsTrue(
          params,
          category !== "",
          "category",
          category,
        );
        addPropertyIfConditionIsTrue(
          params,
          qc1By.length > 0,
          "qc1By",
          qc1By.join(","),
        );
        addPropertyIfConditionIsTrue(
          params,
          qc1Done,
          "isQc1",
          mapBinaryToYesNoAll(qc1Done),
        );
        addPropertyIfConditionIsTrue(
          params,
          selectedCity.length > 0,
          "city",
          selectedCity.join(","),
        );
        addPropertyIfConditionIsTrue(
          params,
          selectedLanguages.length > 0,
          "language",
          selectedLanguages.join(","),
        );
        addPropertyIfConditionIsTrue(
          params,
          uploadFromDate,
          "uploadFromDate",
          uploadFromDate && formatMediaDate(uploadFromDate, "online"),
        );
        addPropertyIfConditionIsTrue(
          params,
          uploadToDate,
          "uploadToDate",
          uploadToDate && formatMediaDate(uploadToDate, "online"),
        );
        addPropertyIfConditionIsTrue(
          params,
          isAdvertisement,
          "isAdvertisement",
          isAdvertisement,
        );
        addPropertyIfConditionIsTrue(params, qc3Status, "qc3", qc3Status);
        addPropertyIfConditionIsTrue(
          params,
          photo,
          "photo",
          mapYesNoAllToBinary(photo),
        );
        addPropertyIfConditionIsTrue(
          params,
          graph,
          "graph",
          mapYesNoAllToBinary(graph),
        );
        addPropertyIfConditionIsTrue(
          params,
          tv,
          "isTv",
          mapYesNoAllToBinary(tv),
        );
        addPropertyIfConditionIsTrue(
          params,
          isContinued,
          "isContinued",
          mapYesNoAllToBinary(isContinued),
        );
        addPropertyIfConditionIsTrue(
          params,
          isWrongCropped,
          "isWrongCropped",
          isWrongCropped === "Yes",
        );

        addPropertyIfConditionIsTrue(
          params,
          stitched,
          "stitch",
          mapYesNoAllToBinary(stitched),
        );
        addPropertyIfConditionIsTrue(params, tv, "tv", tv);
        addPropertyIfConditionIsTrue(
          params,
          publicationGroup,
          "pubGroupId",
          publicationGroup,
        );
        addPropertyIfConditionIsTrue(
          params,
          publication && publication.length > 0,
          "publicationId",
          Array.isArray(publication) ? publication.join(",") : publication,
        );
        addPropertyIfConditionIsTrue(
          params,
          pubType,
          "pubType",
          pubType.toLowerCase(),
        );
        addPropertyIfConditionIsTrue(
          params,
          pageNumber !== "",
          "pageNumber",
          pageNumber,
        );
        addPropertyIfConditionIsTrue(
          params,
          isNoCompany !== false,
          "noCompany",
          isNoCompany,
        );
        addPropertyIfConditionIsTrue(
          params,
          searchKeyword !== "",
          "searchKeyword",
          searchKeyword,
        );
        addPropertyIfConditionIsTrue(
          params,
          bodySearch !== undefined,
          "bodySearch",
          !!bodySearch,
        );
        addPropertyIfConditionIsTrue(
          params,
          bodySearch !== undefined,
          "bodySearch",
          !!bodySearch
        );
        addPropertyIfConditionIsTrue(
          params,
          textInclude,
          "includeText",
          textInclude,
        );
        addPropertyIfConditionIsTrue(
          params,
          selectedTags && selectedTags.length > 0,
          "tags",
          selectedTags.map((tag) => tag.id || tag.name || tag).join(","),
        );
        addPropertyIfConditionIsTrue(
          params,
          selectedPubCategory && selectedPubCategory.length > 0,
          "publicationCategory",
          selectedPubCategory.join(","),
        );

        if (isFetchCompanyWise) {
          // 👇 Fetch company-wise summary
          setSummaryWise((prev) => ({ ...prev, loading: true }));
          const response = await getQc1TableDataOrCompanyWiseData(params, true);
          const data = response?.data?.responseData?.data || [];
          setSummaryWise({ data, loading: false });
        } else {
          // 👇 Fetch normal grid data
          setGridDataLoading(true);
          const response = await getQc1TableDataOrCompanyWiseData(
            params,
            false,
          );
          handleApiResponse(response, setGridData);
        }
      } catch (error) {
        snack.error("Error while fetching.");
        if (isFetchCompanyWise) {
          setSummaryWise({ data: [], loading: false });
        } else {
          setGridData([]);
        }
      } finally {
        if (!isFetchCompanyWise) {
          setGridDataLoading(false);
          unsavedChangesRef.current.unsavedRows = {};
          unsavedChangesRef.current.rowsBeforeChange = {};
        } else {
          setSummaryWise((prev) => ({ ...prev, loading: false }));
        }
      }
    },
    [
      selectedClient,
      fromDate,
      toDate,
      withCategory,
      articleId,
      systemArticleId,
      uploadFromDate,
      uploadToDate,
      category,
      graph,
      pageNumber,
      photo,
      pubType,
      publication,
      publicationGroup,
      qc1By,
      qc1Done,
      selectedCity,
      selectedCompanies,
      selectedLanguages,
      stitched,
      tv,
      isContinued,
      isNoCompany,
      searchKeyword,
      bodySearch,
      textInclude,
      withChildren,
      selectedTags,
      selectedPubCategory,
      isAdvertisement,
      isWrongCropped,
      qc3Status,
    ],
  );

  return {
    fetchListArticleByQC1Print,
  };
};

export default useFetchListArticleByQC1Print;
