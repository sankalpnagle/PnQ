import { Box } from "@mui/material";
import { useState } from "react";
import SearchFilters from "../screen-components/magazine-stitch/SearchFilters";
import MagazineStitchGrid from "../screen-components/magazine-stitch/MagazineStitchGrid";

import { useApiQuery } from "../hooks/useApiQuery";
import { getQc1TableDataOrCompanyWiseData } from "../api/qc1/print/print";
import { formattedDate, formattedNextDay } from "../constants/dates";
import { formatMediaDate } from "../utils/formatMediaDate";

const MagazineStitch = () => {
  const [formFields, setFormFields] = useState({
    fromDate: formattedDate,
    toDate: formattedNextDay,
    stitchedArticles: "N",
  });
  const [publications, setPublications] = useState([]);
  // Separate state for submitted params - only updates on Search click
  const [submittedParams, setSubmittedParams] = useState(null);

  const { data, isLoading, isFetching, refetch } = useApiQuery({
    key: ["magazineStitch", submittedParams],
    apiFn: (params) => getQc1TableDataOrCompanyWiseData(params, false),
    params: submittedParams,
    enabled: !!submittedParams, // Only enabled when we have submitted params
    options: {
      cacheTime: 0, // Don't cache the results
      staleTime: 0, // Consider data immediately stale
      onSuccess: (res) => {
        console.log("Magazine Stitch Data:", res.data);
      },
      onError: (err) => {
        console.error("Error fetching Magazine Stitch Data:", err);
      },
    },
  });

  const handleSearch = () => {
    // Update the submitted params which will trigger the fetch
    setSubmittedParams({
      fromDate: formatMediaDate(formFields.fromDate, "print"),
      toDate: formatMediaDate(formFields.toDate, "print"),
      publicationId: publications.join(","),
      stitch: formFields.stitchedArticles,
      pubType: "magazine",
    });
  };

  const handleClear = () => {
    setFormFields({
      fromDate: formattedDate,
      toDate: formattedNextDay,
      publication: [],
      stitchedArticles: "No",
    });
  };

  const handleStitchSuccess = () => {
    // Force refetch with fresh data, bypassing cache
    refetch({ cancelRefetch: true });
  };

  return (
    <Box sx={{ px: 1 }}>
      <SearchFilters
        formFields={formFields}
        setFormFields={setFormFields}
        publications={publications}
        setPublications={setPublications}
        onSearch={handleSearch}
        onClear={handleClear}
        isLoading={isLoading || isFetching}
      />
      <MagazineStitchGrid
        data={data?.data?.responseData?.data || []}
        loading={isLoading || isFetching}
        onStitchSuccess={handleStitchSuccess}
      />
    </Box>
  );
};

export default MagazineStitch;
