import { Box } from "@mui/material";
import { useState, useMemo } from "react";
import { useApiQuery } from "../hooks/useApiQuery";
import { getBackTrack, runBackTrack } from "../api/backtrack/backtrack";
import { formatMediaDate } from "../utils/formatMediaDate";
import { formattedDate, formattedNextDay } from "../constants/dates";
import useDropdowns from "../hooks/useDropdowns";
import SearchFilters from "../screen-components/backtrack/SearchFilters";
import BackTrackGrid from "../screen-components/backtrack/BackTrackGrid";
import { useMutation } from "@tanstack/react-query";
import { snack } from "../@core/providers/SnackProvider";

const BackTrack = () => {
  const [formFields, setFormFields] = useState({
    startDate: formattedDate,
    endDate: formattedNextDay,
  });
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const { companyArray } = useDropdowns();

  // Map company IDs to company names
  const companyNames = useMemo(() => {
    if (selectedCompanies.length === 0) return [];
    return selectedCompanies
      .map((companyId) => {
        const company = companyArray.find((c) => c.companyId === companyId);
        return company ? company.companyName : "";
      })
      .filter(Boolean);
  }, [selectedCompanies, companyArray]);

  // BackTrack query
  const {
    data: trackData = [],
    isLoading: loading,
    refetch,
  } = useApiQuery({
    key: "backtrack",
    apiFn: getBackTrack,
    params: {
      startDate: formatMediaDate(formFields.startDate, "print"),
      endDate: formatMediaDate(formFields.endDate, "print"),
      ...(companyNames.length > 0 && {
        companyIds: companyNames.join(","),
      }),
    },
    enabled: false,
  });

  // Run BackTrack mutation
  const { mutate: runBackTrackMutation, isPending: running } = useMutation({
    mutationFn: runBackTrack,
    onSuccess: () => {
      snack.success("BackTrack request started successfully");
      // Refresh the data after a short delay
      setTimeout(() => {
        refetch();
      }, 1000);
    },
    onError: (error) => {
      snack.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to start BackTrack request"
      );
    },
  });

  const handleRun = () => {
    if (
      !formFields.startDate ||
      !formFields.endDate ||
      selectedCompanies.length === 0
    ) {
      snack.error("Please select dates and at least one company");
      return;
    }

    const requestData = {
      start_date: formatMediaDate(formFields.startDate, "print"),
      end_date: formatMediaDate(formFields.endDate, "print"),
      company_ids: companyNames,
      language: "en",
      batch_size: 100,
      max_workers: 4,
      dry_run: false,
      process_print: true,
      process_online: true,
      enable_checkpoints: true,
      chunk_days: 7,
      resume: true,
      use_mongo_checkpoints: true,
      auto_resume_on_crash: true,
      max_auto_retries: 3,
      retry_delay_seconds: 10,
    };

    runBackTrackMutation(requestData);
  };

  return (
    <Box p={2} display="flex" flexDirection="column" gap={2}>
      <SearchFilters
        formFields={formFields}
        setFormFields={setFormFields}
        selectedCompanies={selectedCompanies}
        setSelectedCompanies={setSelectedCompanies}
        refetch={refetch}
        loading={loading}
        onRun={handleRun}
        running={running}
      />
      <BackTrackGrid loading={loading} data={trackData} />
    </Box>
  );
};

export default BackTrack;
