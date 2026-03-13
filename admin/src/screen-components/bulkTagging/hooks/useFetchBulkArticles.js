import { useState, useCallback } from "react";
import { getQc1TableDataOrCompanyWiseData } from "../../../api/qc1/print/print";
import { getQc1OnlineTableDataOrCompanyWiseData } from "../../../api/qc1/online/online";
import { snack } from "../../../@core/providers/SnackProvider";

export const useFetchBulkArticles = (mediaType) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchArticles = useCallback(
    async (ids) => {
      if (!ids || ids.length === 0) {
        snack.error("Please provide at least one ID");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const params = {
          [mediaType === "print" ? "systemArticleIds" : "socialFeedIds"]:
            ids.join(","),
        };

        let response;
        if (mediaType === "print") {
          response = await getQc1TableDataOrCompanyWiseData(params, false);
        } else {

          response = await getQc1OnlineTableDataOrCompanyWiseData(
            params,
            false
          );
        }

        if (response?.data?.responseData?.statusCode === 1) {
          const data = response.data.responseData.data || [];
          setArticles(data);

          if (data.length === 0) {
            snack.error("No articles found for the provided IDs");
          } else {
            snack.success(`Found ${data.length} article(s)`);
          }
        } else {
          const errorMessage =
            response?.data?.responseData?.message || "Failed to fetch articles";
          setError(errorMessage);
          snack.error(errorMessage);
          setArticles([]);
        }
      } catch (err) {
        const errorMessage =
          err?.response?.data?.message ||
          err?.message ||
          "Error while fetching articles";
        setError(errorMessage);
        snack.error(errorMessage);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    },
    [mediaType]
  );

  return {
    articles,
    loading,
    error,
    fetchArticles,
  };
};
