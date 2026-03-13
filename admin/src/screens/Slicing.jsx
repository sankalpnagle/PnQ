import { useEffect, useMemo, useState } from "react";
import MenuTabs from "../screen-components/slicing/MenuTabs";
import { Box } from "@mui/material";
import SearchFilters from "../screen-components/slicing/SearchFilters";
import OnlineSlicing from "../screen-components/slicing/OnlineSlicing";
import PrintSlicing from "../screen-components/slicing/PrintSlicing";
import useStore from "../store/store";
import useFetchMongoData from "../hooks/useFetchMongoData";

const Slicing = () => {
  const [value, setValue] = useState("online");
  const [gridData, setGridData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchAfterSave, setFetchAfterSave] = useState(false);
  const userPermissions = { online: true, print: true };

  const { companyData: companiesArray, fetchCompanyData } = useStore();
  const { data: subjects } = useFetchMongoData(`/common/reportingSubjects`);
  const { data: languages } = useFetchMongoData(`/common/languageList`);

  const subjectArray = useMemo(
    () => subjects?.responseData?.data?.result || [],
    [subjects]
  );
  const languageArray = useMemo(
    () => languages?.responseData?.data?.result[0]?.languageList || [],
    [languages]
  );
  useEffect(() => {
    fetchCompanyData("");
  }, [fetchCompanyData]);
  return (
    <Box sx={{ px: 1.5 }}>
      <MenuTabs
        value={value}
        setValue={setValue}
        permission={userPermissions}
        setGridData={setGridData}
      />
      <SearchFilters
        companiesArray={companiesArray}
        languageArray={languageArray}
        subjectArray={subjectArray}
        setGridData={setGridData}
        value={value}
        loading={loading}
        setLoading={setLoading}
        fetchAfterSave={fetchAfterSave}
        setFetchAfterSave={setFetchAfterSave}
      />
      {value === "online" && (
        <OnlineSlicing
          companiesArray={companiesArray}
          languageArray={languageArray}
          subjectArray={subjectArray}
          gridData={gridData}
          setGridData={setGridData}
          loading={loading}
          setFetchAfterSave={setFetchAfterSave}
        />
      )}
      {value === "print" && (
        <PrintSlicing
          companiesArray={companiesArray}
          languageArray={languageArray}
          subjectArray={subjectArray}
          gridData={gridData}
          setGridData={setGridData}
          loading={loading}
          setFetchAfterSave={setFetchAfterSave}
        />
      )}
    </Box>
  );
};

export default Slicing;
