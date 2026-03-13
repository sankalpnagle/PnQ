import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { Box, TextField, Button, Paper } from "@mui/material";
import { styled } from "@mui/system";
import useStore from "../../store/store";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import AutoGenerateModal from "./AutoGenerateModal";
import AutorenewIcon from "@mui/icons-material/Autorenew";
// import DeleteIcon from "@mui/icons-material/Delete";
import { deleteBooleanKeywords } from "../../api/keywordBoolean/keywordBoolean";
import { deleteMultipleBoolean } from "../../api/keywordBoolean/elasticBoolean";
import { snack } from "../../@core/providers/SnackProvider";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";

const StyledTextField = styled(TextField)({
  fontSize: "0.85rem",
});

export const EditModalActions = ({
  language,
  setLanguage,
  row,
  fromWhere,
  selectedFullClient,
  setSelectedFullClient,
  fetchBooleanKeywords,
}) => {
  const [openAutoGenerate, setOpenAutoGenerate] = useState(false);
  const [selectedClient, setSelectedClient] = useState("");
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const handleCloseOpenAutoGenerate = () =>
    setOpenAutoGenerate((prev) => !prev);

  // Only fetch the 2 dropdowns actually needed (instead of all 16 via useDropdowns)
  const {
    languageData,
    allCompanyData,
    fetchLanguageData,
    fetchAllCompanyData,
  } = useStore();

  const languageArray = languageData || [];
  const companyArray = allCompanyData || [];

  useEffect(() => {
    if (!languageData?.length) fetchLanguageData();
    if (!allCompanyData?.length) fetchAllCompanyData();
  }, [languageData, allCompanyData, fetchLanguageData, fetchAllCompanyData]);

  const handleDeleteAllKeywords = async () => {
    try {
      const companyId = row?.companyId || selectedFullClient?.companyId;
      if (!companyId) {
        snack.error("Company ID not found");
        return;
      }

      // Delete from MongoDB first
      await deleteBooleanKeywords(companyId);

      // Then delete from Elastic
      await deleteMultipleBoolean(companyId);

      snack.success(
        "All language keywords deleted successfully from both MongoDB and Elastic",
      );
      fetchBooleanKeywords(); // Refresh the data
      setOpenDeleteDialog(false);
    } catch (error) {
      snack.error("Failed to delete keywords");
    }
  };

  useEffect(() => {
    if (fromWhere === "Add" && selectedClient) {
      const client = companyArray.find((cl) => cl.companyId === selectedClient);

      setSelectedFullClient(client);
    }
  }, [fromWhere, selectedClient, setSelectedFullClient, companyArray]);

  return (
    <Box
      sx={{ display: "flex", alignItems: "center", gap: 1, p: 0.5 }}
      component={Paper}
    >
      {fromWhere !== "Add" ? (
        <StyledTextField
          type="text"
          aria-readonly
          value={row?.companyName}
          InputProps={{
            readOnly: true,
            style: {
              fontSize: "1em",
            },
          }}
          label="Company Name"
          size="small"
        />
      ) : (
        <Box width={300}>
          <CustomSingleSelect
            dropdownToggleWidth={300}
            dropdownWidth={300}
            keyId="companyId"
            keyName="companyName"
            options={companyArray || []}
            setSelectedItem={setSelectedClient}
            selectedItem={selectedClient}
            title="Company"
            height={35}
          />
        </Box>
      )}

      <Box sx={{ width: 300 }}>
        <CustomSingleSelect
          options={languageArray || []}
          dropdownToggleWidth={300}
          dropdownWidth={300}
          keyId="id"
          keyName="name"
          setSelectedItem={setLanguage}
          selectedItem={language}
          title="Language"
          height={35}
        />
      </Box>

      <Button
        size="small"
        variant="contained"
        color="primary"
        onClick={() => setOpenAutoGenerate(true)}
        startIcon={<AutorenewIcon />}

      >
        Auto Generate
      </Button>

      {/* {fromWhere === "Edit" && (
        <Button
          size="small"
          variant="contained"
          color="error"
          onClick={() => setOpenDeleteDialog(true)}
          startIcon={<DeleteIcon />}
        >
          Delete All Keywords
        </Button>
      )} */}

      <AutoGenerateModal
        open={openAutoGenerate}
        handleClose={handleCloseOpenAutoGenerate}
        language={language}
        row={row}
        fromWhere={fromWhere}
        selectedFullClient={selectedFullClient}
        fetchBooleanKeywords={fetchBooleanKeywords}
      />

      <DeleteConfirmationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        onDelete={handleDeleteAllKeywords}
      />
    </Box>
  );
};

EditModalActions.propTypes = {
  language: PropTypes.string.isRequired,
  setLanguage: PropTypes.func.isRequired,
  row: PropTypes.object,
  fromWhere: PropTypes.string,
  selectedFullClient: PropTypes.object,
  setSelectedFullClient: PropTypes.func,
  fetchBooleanKeywords: PropTypes.func,
};
