import { Box, Button, CircularProgress, Paper } from "@mui/material";
import CustomTextField from "../../@core/CutsomTextField";
import { useState } from "react";
import YesOrNo from "../../@core/YesOrNo";
import { makeStyles } from "@mui/styles";
import CompanyFormModal from "./EditModal";
import { snack } from "../../@core/providers/SnackProvider";
import PropTypes from "prop-types";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import { Add, Delete, Search } from "@mui/icons-material";
import {
  getCompanyMaster,
  deleteCompanies,
} from "../../api/masters/companyMaster";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import useStore from "../../store/store";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const SearchFilters = ({ setCompanies, selectedRows, setSelectedRows }) => {
  const classes = useStyle();
  const { fetchAllCompanyData } = useStore();

  const [searchText, setSearchText] = useState("");
  const [activeValue, setActiveValue] = useState("");
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // TanStack Query for search
  const { isLoading: searchLoading, refetch: searchCompanies } = useApiQuery({
    key: ["companyMaster", { searchText, activeValue }],
    apiFn: getCompanyMaster,
    params: {
      searchText: searchText || undefined,
      isActive:
        activeValue === "Active"
          ? "Y"
          : activeValue === "In Active"
          ? "N"
          : undefined,
    },
    enabled: false, // Only run when manually triggered
  });

  // TanStack Query mutation for deleting companies
  const { mutate: deleteCompanyMutation, isLoading: deleteLoading } =
    useApiMutation({
      mutationFn: deleteCompanies,
      onSuccess: (response) => {
        if (response.processStatus.statusCode === 1) {
          setCompanies((prevCompanies) =>
            prevCompanies.filter(
              (company) =>
                !selectedRows
                  .map((i) => i.companyId)
                  .includes(company.companyId)
            )
          );
          handleDeleteClose();
          setSelectedRows([]);
          searchCompanies(); // Refresh search results
          fetchAllCompanyData(true); // Refresh store data
          snack.success(response.processStatus.message);
        } else {
          snack.error(response.updateStatus.status);
        }
      },
      onError: () => {
        snack.error("Error while deleting");
      },
    });

  const handleDeleteOpen = () => setDeleteOpen(true);
  const handleDeleteClose = () => setDeleteOpen(false);

  const handleOpen = () => setOpen(true);

  const handleClose = () => setOpen(false);

  const handleFormSubmit = async (event) => {
    event?.preventDefault();
    try {
      const result = await searchCompanies();
      const data = result.data || [];

      if (data.length) {
        setCompanies(data);
      } else {
        snack.info("No data found");
        setCompanies([]);
      }
    } catch (error) {
      snack.error("Error while fetching");
    }
  };
  const handleDelete = () => {
    const companyIds = selectedRows.map((i) => i.companyId);
    if (!companyIds.length) {
      snack.error("Please select at least one company");
      return;
    }
    deleteCompanyMutation(companyIds);
  };
  return (
    <Box component={Paper} mt={1}>
      <Box
        component="form"
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1,
          p: 1,
        }}
        onSubmit={handleFormSubmit}
      >
        <CustomTextField
          value={searchText}
          setValue={setSearchText}
          placeholder={"Search Text"}
          type={"text"}
          width={200}
          isMediumSize
        />
        <YesOrNo
          classes={classes}
          value={activeValue}
          setValue={setActiveValue}
          width={200}
          placeholder="IsActive"
          mapValue={["All", "Active", "In Active"]}
        />
        <Button
          variant="outlined"
          size="small"
          type="submit"
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
          disabled={searchLoading}
          startIcon={
            searchLoading ? <CircularProgress size={"1em"} /> : <Search />
          }
        >
          Search
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={handleOpen}
          startIcon={<Add />}
        >
          Add
        </Button>
        <Button
          variant="outlined"
          color="error"
          size="small"
          onClick={handleDeleteOpen}
          startIcon={
            deleteLoading ? <CircularProgress size={"1em"} /> : <Delete />
          }
          disabled={deleteLoading}
        >
          Delete
        </Button>
      </Box>
      <CompanyFormModal
        open={open}
        handleClose={handleClose}
        rowId={null}
        isEdit={false}
        fetchMainData={handleFormSubmit}
      />
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={handleDeleteClose}
        onDelete={handleDelete}
      />
    </Box>
  );
};

SearchFilters.propTypes = {
  setCompanies: PropTypes.func.isRequired,
  selectedRows: PropTypes.array.isRequired,
  setSelectedRows: PropTypes.func.isRequired,
};

export default SearchFilters;
