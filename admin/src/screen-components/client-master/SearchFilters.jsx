import { Box, Button, CircularProgress, Paper } from "@mui/material";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import CustomTextField from "../../@core/CutsomTextField";
import YesOrNo from "../../@core/YesOrNo";
import { makeStyles } from "@mui/styles";
import { styled } from "@mui/system";
import AddClientModal from "./AddClientModal";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import AddBulkClients from "./AddBulkClients";
import AddLogo from "./add-logo/AddLogo";
import { Add, Delete, Search } from "@mui/icons-material";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import {
  deleteClients,
  getClientMaster,
  removeCompaniesFromSelectedClients,
} from "../../api/clientmaster/clientDetails";
import { snack } from "../../@core/providers/SnackProvider";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import useStore from "../../store/store";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const StyledWrapper = styled(Box)({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 4,
  marginTop: 1,
  padding: 2,
});

const SearchFilters = ({
  loading,
  setLoading = () => { },
  setData,
  selectedItems,
  setSelectedItems,
  setSelectionModal,
  onEditClient,
}) => {
  const classes = useStyle();

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [isActive, setIsActive] = useState("Active");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [openBulk, setOpenBulk] = useState(false);
  const [openAddLogo, setOpenAddLogo] = useState(false);

  // Company multiselect states
  const [companyOptions, setCompanyOptions] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);

  const { allCompanyData, fetchAllCompanyData } = useStore();

  const [open, setOpen] = useState(false);
  const handleClose = () => setOpen((prev) => !prev);
  const handleDeleteOpen = () => setDeleteOpen((prev) => !prev);
  const handleDeleteClose = () => {
    setDeleteOpen(false);
  };

  // Fetch company dropdown data on mount
  useEffect(() => {
    if (!allCompanyData.length) {
      fetchAllCompanyData();
    }
  }, []);

  useEffect(() => {
    if (allCompanyData.length) {
      const formattedData = allCompanyData.map((item) => ({
        ...item,
        displayName: `${item.companyId} - ${item.companyName}`,
      }));
      setCompanyOptions(formattedData);
    }
  }, [allCompanyData]);

  const handleSubmit = async (event) => {
    event?.preventDefault();
    try {
      setLoading(true);

      const response = await getClientMaster({
        searchText,
        fromDate,
        toDate,
        isActive,
        companyIds: selectedCompanies,
      });

      if (response.responseData.message === "success") {
        setData(response.responseData.data || []);
      }
    } catch (error) {
      snack.info("No Client found.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClient = async () => {
    try {
      const clientIds = selectedItems.map((i) => i.clientId);
      const response = await deleteClients(clientIds);

      if (response.processStatus.statusCode === 1) {
        snack.success(response.processStatus.message);

        handleDeleteClose();
        setSelectedItems([]);
        setSelectionModal([]);
        await handleSubmit();
      } else {
        snack.error("Something went wrong.");
      }
    } catch (error) {
      snack.error("Something went wrong.");
    }
  };

  const handleClear = () => {
    setFromDate(null);
    setToDate(null);
    setSearchText("");
    setIsActive("Y");
    setSelectedCompanies([]);
  };

  const handleRemoveCompanies = async () => {
    try {
      const clientIds = selectedItems.map((i) => i.clientId);
      const response = await removeCompaniesFromSelectedClients(
        clientIds,
        selectedCompanies,
      );
      if (response.processStatus.statusCode === 1) {
        snack.success(response.processStatus.message);
        handleClear();
        await handleSubmit();
      } else {
        snack.error("Something went wrong.");
      }
    } catch (error) {
      snack.error("Something went wrong.");
    }
  };

  return (
    <>
      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
        <StyledWrapper component={Paper}>
          <BaseDatePicker
            label="Subscription Start"
            value={fromDate}
            onChange={setFromDate}
            size="small"
            showTime={false}
          />

          <BaseDatePicker
            label="Subscription End"
            value={toDate}
            onChange={setToDate}
            size="small"
            showTime={false}
          />

          <CustomTextField
            width={200}
            placeholder={"search text"}
            type={"text"}
            value={searchText}
            setValue={setSearchText}
            isMediumSize={true}
          />
          <YesOrNo
            classes={classes}
            mapValue={["Active", "In Active"]}
            placeholder="active"
            value={isActive}
            setValue={setIsActive}
            width={100}
          />

          <Box sx={{ width: 250 }}>
            <CustomMultiSelect
              title="Companies"
              options={companyOptions}
              selectedItems={selectedCompanies}
              setSelectedItems={setSelectedCompanies}
              keyId="companyId"
              keyName="displayName"
              dropdownWidth={300}
              dropdownToggleWidth={250}
              height={25}
            />
          </Box>
          <Button
            size="small"
            variant={loading ? "outlined" : "contained"}
            type="submit"
            sx={{ mb: 0.3, display: "flex", alignItems: "center", gap: 1 }}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
          >
            Search
          </Button>
          <Button
            size="small"
            variant="outlined"
            sx={{ mb: 0.3 }}
            onClick={() => setOpen((prev) => !prev)}
            startIcon={<Add />}
          >
            Add
          </Button>
          {/* <Button
            size="small"
            variant="outlined"
            sx={{ mb: 0.3 }}
            onClick={() => setOpenBulk(true)}
            startIcon={<Add />}
          >
            Add Bulk
          </Button> */}
          <Button
            size="small"
            variant="outlined"
            sx={{ mb: 0.3 }}
            onClick={() => setOpenAddLogo(true)}
            startIcon={<Add />}
          >
            Add Logo
          </Button>
          <Button
            size="small"
            color="error"
            variant="outlined"
            onClick={handleRemoveCompanies}
            disabled={
              selectedCompanies.length === 0 || selectedItems.length === 0
            }
          >
            ({selectedCompanies.length}) Remove companies
          </Button>
          {/* <Button
            size="small"
            variant="outlined"
            onClick={handleClear}
            sx={{ mb: 0.3 }}
            startIcon={<Clear />}
          >
            Clear
          </Button> */}
          <Button
            size="small"
            variant="outlined"
            color="error"
            sx={{ mb: 0.3 }}
            onClick={handleDeleteOpen}
            startIcon={<Delete />}
          >
            Delete
          </Button>
        </StyledWrapper>
      </Box>
      <AddClientModal open={open} onClose={handleClose} onEditClient={onEditClient} />
      {/* <AddBulkClients open={openBulk} setOpen={setOpenBulk} /> */}
      <AddLogo open={openAddLogo} setOpen={setOpenAddLogo} />
      <DeleteConfirmationDialog
        open={deleteOpen}
        onDelete={handleDeleteClient}
        onClose={handleDeleteClose}
      />
    </>
  );
};

SearchFilters.propTypes = {
  loading: PropTypes.bool.isRequired,
  setLoading: PropTypes.func,
  setData: PropTypes.func.isRequired,
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  onEditClient: PropTypes.func,
};
export default SearchFilters;
