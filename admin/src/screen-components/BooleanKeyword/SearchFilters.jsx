import PropTypes from "prop-types";
import { Box, Button, CircularProgress, Paper } from "@mui/material";
import { Fragment, useState, useEffect } from "react";
import YesOrNo from "../../@core/YesOrNo";
import AddEditDialog from "./AddEditDialog";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import CheckboxComp from "../../@core/checkbox/Checkbox";
import { Add, Clear, Search } from "@mui/icons-material";
import useSettings from "../../hooks/useSettings";
import useStore from "../../store/store";
import { getCompanyBooleans } from "../../api/keywordBoolean/keywordBoolean";
import { snack } from "../../@core/providers/SnackProvider";

const SearchFilters = ({
  loading,
  setLoading,
  setData,
  setSelectedClient: setSelectedClientParent,
}) => {
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedValidity, setSelectedValidity] = useState("Yes");
  const [autoSelectCompanies, setAutoSelectCompanies] = useState(true);
  const [open, setOpen] = useState(false);

  const { priorityClients } = useSettings();
  const { companyData, fetchCompanyData, allCompanyData, fetchAllCompanyData } = useStore();
  const companyArray = allCompanyData || [];

  // Fetch allCompanyData if not loaded yet
  useEffect(() => {
    if (!allCompanyData?.length) fetchAllCompanyData();
  }, [allCompanyData, fetchAllCompanyData]);

  // Sync selectedClient with parent component
  useEffect(() => {
    if (setSelectedClientParent) {
      setSelectedClientParent(selectedClient);
    }
  }, [selectedClient, setSelectedClientParent]);

  // Fetch companies when client is selected
  useEffect(() => {
    if (selectedClient) {
      fetchCompanyData(selectedClient);
    } else {
      // Clear selected companies when client is deselected
      setSelectedCompanies([]);
      setAutoSelectCompanies(false);
    }
  }, [selectedClient, fetchCompanyData]);

  // Auto-select all companies when checkbox is ticked and client changes
  useEffect(() => {
    if (autoSelectCompanies && selectedClient && companyData.length > 0) {
      setSelectedCompanies(companyData.map((company) => company.companyId));
    }
  }, [selectedClient, companyData, autoSelectCompanies]);

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true);
      const params = {};
      if (selectedCompanies.length > 0) {
        params.companyId = selectedCompanies.join(",");
      }
      if (selectedValidity)
        params.isActive = selectedValidity === "Yes" ? "Y" : "N";

      const result = await getCompanyBooleans(params);
      setData(result);
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Fragment>
      <Box component={"form"} onSubmit={handleFormSubmit}>
        <Box
          component={Paper}
          variant="outlined"
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            px: 0.5,
            py: 1,
            gap: 1,
            mt: 1,
          }}
        >
          <Box width={300}>
            <CustomSingleSelect
              dropdownToggleWidth={300}
              dropdownWidth={300}
              keyId="clientId"
              keyName="clientName"
              options={priorityClients || []}
              setSelectedItem={setSelectedClient}
              selectedItem={selectedClient}
              title="Client"
              height={35}
            />
          </Box>

          <Box width={300}>
            <CustomMultiSelect
              dropdownToggleWidth={300}
              dropdownWidth={400}
              keyId="companyId"
              keyName="companyName"
              options={selectedClient ? companyData || [] : companyArray || []}
              setSelectedItems={setSelectedCompanies}
              selectedItems={selectedCompanies}
              title="Company"
              height={35}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CheckboxComp
              value={autoSelectCompanies}
              setValue={setAutoSelectCompanies}
              label="Auto-select all companies"
            />
          </Box>

          <YesOrNo
            mapValue={["Yes", "No"]}
            placeholder="Is Active"
            value={selectedValidity}
            setValue={setSelectedValidity}
            width={200}
          />
          <Button
            variant="outlined"
            size="small"
            type="submit"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
            disabled={loading}
          >
            Search
          </Button>
          <Button
            variant="outlined"
            size="small"
            color="error"
            startIcon={<Clear />}
            onClick={() => {
              setSelectedClient("");
              setSelectedCompanies([]);
              setSelectedValidity("Yes");
              setAutoSelectCompanies(false);
            }}
          >
            Reset
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setOpen((prev) => !prev)}
            startIcon={<Add />}
          >
            Add
          </Button>
        </Box>
      </Box>
      <AddEditDialog
        open={open}
        handleClose={() => setOpen((prev) => !prev)}
        fromWhere="Add"
      />
    </Fragment>
  );
};

SearchFilters.propTypes = {
  loading: PropTypes.bool.isRequired,
  setLoading: PropTypes.func.isRequired,
  setData: PropTypes.func.isRequired,
};
export default SearchFilters;
