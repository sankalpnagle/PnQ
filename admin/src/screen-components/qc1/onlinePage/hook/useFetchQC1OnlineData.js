import { useState, useCallback } from "react";
import { mapBinaryToYesNoAll } from "../../../../utils/mapBinaryToYesNoAll";
import toast from "react-hot-toast";
import { formatMediaDate } from "../../../../utils/formatMediaDate";
import { getQc1OnlineTableDataOrCompanyWiseData } from "../../../../api/qc1/online/online";
import { handleApiResponse } from "../../../../utils/responseHandler";

const useFetchTableData = ({
  fromDate,
  dateNow,
  selectedDateType,
  selectedClient,
  selectedCompanies,
  publications,
  selectedLanguages,
  selectedCountries,
  headOrSummary,
  bodySearch,
  qc1By,
  link,
  isQc1Done,
  isImage,
  isVideo,
  socialFeedId,
  includeText,
  classification,
  withChildren,
  selectedTags,
  selectedMediaType,
  qc3Status,
}) => {
  const [tableDataLoading, setTableDataLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [sortedFilteredRows, setSortedFilteredRows] = useState([]);
  const [summaryWise, setSummaryWise] = useState({
    data: [],
    loading: false,
  });

  const fetchTableData = useCallback(
    async (client, dates, isFetchCompanyWise = false) => {
      try {
        setSortedFilteredRows([]);

        const params = {
          fromDate: formatMediaDate(dates?.startDate || fromDate, "online"),
          toDate: formatMediaDate(dates?.endDate || dateNow, "online"),
          dateType: selectedDateType,
          ...(selectedClient || client
            ? { clientId: selectedClient || client?.clientId }
            : {}),
          ...(selectedCompanies.length > 0
            ? { companyIds: selectedCompanies.join(",") }
            : {}),
          ...(headOrSummary ? { searchText: headOrSummary } : {}),
          ...(bodySearch !== undefined ? { bodySearch: !!bodySearch } : {}),
          ...(publications.length > 0
            ? { publicationName: publications.join(",") }
            : {}),
          ...(qc1By.length > 0 ? { qc1By: qc1By.join(",") } : {}),
          ...(link ? { link } : {}),
          ...(qc3Status ? { qc3Status } : {}),
          ...(isQc1Done !== ""
            ? { isQc1: mapBinaryToYesNoAll(isQc1Done) }
            : {}),
          ...(selectedLanguages.length > 0
            ? { language: selectedLanguages.join(",") }
            : {}),
          ...(selectedCountries.length > 0
            ? { countryIds: selectedCountries.join(",") }
            : {}),
          ...(isImage ? { hasImage: "Y" } : {}),
          ...(isVideo ? { hasVideo: "Y" } : {}),
          ...(socialFeedId ? { socialFeedIds: socialFeedId } : {}),
          ...(includeText ? { includeText: !!includeText } : {}),
          ...(includeText ? { classification: classification } : {}),
          ...(withChildren ? { withChildren: withChildren } : {}),
          ...(selectedTags && selectedClient && selectedTags.length > 0
            ? {
                tags: selectedTags
                  .map((tag) => tag.id || tag.name || tag)
                  .join(","),
              }
            : {}),
          ...(selectedMediaType && selectedMediaType.length > 0
            ? {
                mediaType: selectedMediaType.join(","),
              }
            : {}),
        };

        if (isFetchCompanyWise) {
          // 👇 Fetch company-wise summary
          setSummaryWise((prev) => ({ ...prev, loading: true }));
          const response = await getQc1OnlineTableDataOrCompanyWiseData(
            params,
            true,
          );
          const data = response?.data?.responseData?.data || [];
          setSummaryWise({ data, loading: false });
        } else {
          // 👇 Fetch normal grid data
          setTableDataLoading(true);

          const response = await getQc1OnlineTableDataOrCompanyWiseData(
            params,
            false,
          );

          handleApiResponse(response, setTableData);
        }
      } catch (error) {
        toast.error("Error while fetching.");
      } finally {
        if (isFetchCompanyWise) {
          setSummaryWise((prev) => ({ ...prev, loading: false }));
        }
        setTableDataLoading(false);
      }
    },
    [
      fromDate,
      headOrSummary,
      bodySearch,
      isImage,
      isQc1Done,
      isVideo,
      link,
      qc1By,
      selectedClient,
      selectedCompanies,
      selectedCountries,
      selectedDateType,
      selectedLanguages,
      socialFeedId,
      dateNow,
      includeText,
      classification,
      withChildren,
      publications,
      selectedTags,
      selectedMediaType,
      qc3Status,
    ],
  );

  return {
    tableData,
    setTableData,
    tableDataLoading,
    sortedFilteredRows,
    setSortedFilteredRows,
    fetchTableData,
    summaryWise,
  };
};

export default useFetchTableData;
