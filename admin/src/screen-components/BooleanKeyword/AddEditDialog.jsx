/* eslint-disable react-hooks/exhaustive-deps */
import PropTypes from "prop-types";
import QueryBox from "./QueryBox";
import WildcardSection from "./WildcardSection";
import HistorySection from "./HistorySection";
import { EditModalActions } from "./EditModalActions";
import { useEffect, useState } from "react";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { fetchCompanyKeywords } from "../../api/keywordBoolean/keywordBoolean";
import { snack } from "../../@core/providers/SnackProvider";

const AddEditDialog = ({ open, handleClose, fromWhere, row }) => {
  const [language, setLanguage] = useState("en");
  const [filteredIncludeData, setFilteredIncludeData] = useState([]);
  const [filteredExcludeData, setFilteredExcludeData] = useState([]);
  const [wildcards, setWildcards] = useState([]);
  const [versions, setVersions] = useState([]);
  const [booleanId, setBooleanId] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);

  const fetchBooleanKeywords = async () => {
    const companyId = row?.companyId || selectedClient?.companyId;
    if (!companyId) {
      console.warn("No companyId available for fetchBooleanKeywords");
      return;
    }
    try {
      const response = await fetchCompanyKeywords(companyId);
      console.log("=== companyKeywords FULL response ===", response);

      let localIncludeQuery = response?.includeQuery || [];
      let localExcludeQuery = response?.excludeQuery || [];

      const filteredIncludeLocalData = localIncludeQuery.filter(
        (item) => item.langId === language,
      );
      const filteredExcludeLocalData = localExcludeQuery.filter(
        (item) => item.langId === language,
      );
      setFilteredIncludeData(filteredIncludeLocalData);
      setFilteredExcludeData(filteredExcludeLocalData);

      // Extract wildcards from includeQuery items for the current language
      const langWildcards = filteredIncludeLocalData.flatMap(
        (item) => item.wildCards || [],
      );
      setWildcards(langWildcards);
      // Get booleanId (queryId) from the first includeQuery item for current language
      const currentQueryId = filteredIncludeLocalData[0]?.queryId || "";
      setBooleanId(currentQueryId);
      setVersions(response?.versions || []);
    } catch (error) {
      console.error("fetchBooleanKeywords error:", error);
      snack.error("Something went wrong.");
    }
  };
  useEffect(() => {
    if (open && fromWhere === "Edit") {
      fetchBooleanKeywords();
    }
  }, [open, row?.companyId, language, fromWhere]);

  return (
    <BaseSlideModal
      open={open}
      onClose={() => {
        handleClose();
        setFilteredExcludeData([]);
        setFilteredIncludeData([]);
        setWildcards([]);
        setVersions([]);
        setBooleanId("");
      }}
      size="xxl"
      showCloseIcon
      title={`${fromWhere} Item`}
    >
      <EditModalActions
        language={language}
        setLanguage={setLanguage}
        row={row}
        fromWhere={fromWhere}
        selectedFullClient={selectedClient}
        setSelectedFullClient={setSelectedClient}
        fetchBooleanKeywords={fetchBooleanKeywords}
      />
      <QueryBox
        type={"Include Query"}
        row={row}
        language={language}
        filteredExcludeData={filteredExcludeData}
        filteredIncludeData={filteredIncludeData}
        fetchData={fetchBooleanKeywords}
        selectedFullClient={selectedClient}
        fromWhere={fromWhere}
      />
      {/* wildcards */}
      <WildcardSection
        companyName={row?.companyName}
        wildcards={wildcards}
        setWildcards={setWildcards}
        companyId={row?.companyId || selectedClient?.companyId}
        fetchData={fetchBooleanKeywords}
        row={row}
        selectedFullClient={selectedClient}
        booleanId={booleanId}
      />
      {/* history */}
      <HistorySection
        companyName={row?.companyName}
        versions={versions}
        companyId={row?.companyId || selectedClient?.companyId}
        fetchData={fetchBooleanKeywords}
      />
      {/* exclude query - commented out */}
      {/* <QueryBox
        type={"Exclude Query"}
        row={row}
        language={language}
        filteredExcludeData={filteredExcludeData}
        filteredIncludeData={filteredIncludeData}
        fetchData={fetchBooleanKeywords}
        selectedFullClient={selectedClient}
        fromWhere={fromWhere}
      /> */}
    </BaseSlideModal>
  );
};

AddEditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  fromWhere: PropTypes.string.isRequired,
  row: PropTypes.shape({
    companyId: PropTypes.string.isRequired,
    companyName: PropTypes.string,
  }).isRequired,
};
export default AddEditDialog;
