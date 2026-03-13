import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import axiosInstance from "../../../../axiosConfig";
import { Box } from "@mui/material";

const CompanyList = ({
  selectedClient,
  selectedCompanies,
  setSelectedCompanies,
  isDisabled,
}) => {
  // Fetch logic
  const [companies, setCompanies] = useState([]);

  const fetchCompaniesWithClient = async (key) => {
    try {
      const endpoint = `common/companyList?clientId=${key || ""}`;

      const response = await axiosInstance.get(endpoint);
      if (response.data.responseData.statusCode === 1) {
        setCompanies(response.data.responseData.data.result || []);
      }
    } catch (error) {
      setCompanies([]);
      console.error("Error fetching companies:", error.message);
    }
  };

  useEffect(() => {
    fetchCompaniesWithClient(selectedClient);
  }, [selectedClient]);

  return (
    <Box>
      <CustomMultiSelect
        dropdownToggleWidth={250}
        dropdownWidth={250}
        keyId="companyId"
        keyName="companyName"
        options={companies || []}
        selectedItems={selectedCompanies}
        setSelectedItems={setSelectedCompanies}
        title="Companies"
        isDisabled={isDisabled}
        height={35}
      />
    </Box>
  );
};

CompanyList.propTypes = {
  selectedClient: PropTypes.string,
  selectedCompanies: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.string.isRequired,
      companyName: PropTypes.string.isRequired,
    })
  ).isRequired,
  setSelectedCompanies: PropTypes.func.isRequired,
  isDisabled: PropTypes.bool,
};

export default CompanyList;
