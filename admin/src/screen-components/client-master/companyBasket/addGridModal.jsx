import { useRef, useState } from "react";
import {
  Box,
  Modal,
  Button,
  Typography,
  IconButton,
  CircularProgress,
  TextField,
  InputAdornment,
  Tooltip,
} from "@mui/material";
import { DataGrid, GridClearIcon } from "@mui/x-data-grid";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import CloseIcon from "@mui/icons-material/Close";
import { BACKGROUND_COLORS } from "../../../constants/colors";
import axiosInstance from "../../../../axiosConfig";
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import useFetchMongoData from "../../../hooks/useFetchMongoData";
import DownloadIcon from "@mui/icons-material/Download";
import * as XLSX from "xlsx";

const AddGridModal = ({
  open,
  handleClose,
  usedRows = [],
  clientId,
  handleFetchMainData,
}) => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectionModal, setSelectionModal] = useState([]);
  const [addLoading, setAddLoading] = useState(false);
  const [removeLoading, setRemoveLoading] = useState(false);
  const fileInputRef = useRef(null);

  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const { data: companyData } = useFetchMongoData(`common/companyList`);
  const companyArray = companyData?.responseData?.data?.result || [];

  const columns = [
    { field: "companyId", headerName: "Company ID", width: 200 },
    { field: "companyName", headerName: "Company Name", width: 300 },
  ];

  const rows = usedRows.map((ListItem, index) => ({
    id: index,
    companyId: ListItem.companyId,
    companyName: ListItem.companyName,
  }));

  const handleSelectionChange = (newSelection) => {
    setSelectionModal(newSelection);
    const selectedRowsData = rows.filter((row) =>
      newSelection.includes(row.id)
    );
    setSelectedRows(selectedRowsData);
  };

  const handleAddNewCompanies = async () => {
    try {
      setAddLoading(true);
      const usedCompanyIds = usedRows.map((i) => i.companyId);
      const companiesToAdd = companyArray
        .filter(
          (company) =>
            selectedCompanies.includes(company.companyId) &&
            !usedCompanyIds.includes(company.companyId)
        )
        .map((i) => ({ companyId: i.companyId, companyName: i.companyName }));

      const requestData = {
        clientId,
        companies: companiesToAdd,
      };
      const response = await axiosInstance.post(
        `/addCompanyToBasket`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.result.success[0].status);
        setSelectedCompanies([]);
        handleFetchMainData();
        handleClose();
      } else {
        toast.error(response.data.processStatus.result.error[0]?.status);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemoveCompanies = async () => {
    try {
      setRemoveLoading(true);
      const params = {
        clientId,
        companyIds: selectedRows.map((i) => i.companyId).join(","),
      };
      const response = await axiosInstance.delete(`/removeCompanyFromBasket`, {
        params,
      });
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.result.success[0].status);
        handleFetchMainData();

        setSelectedRows([]);
        setSelectionModal([]);
        handleClose();
      } else {
        toast.error(response.data.processStatus.result.error[0]?.status);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setRemoveLoading(false);
    }
  };

  const handleCloseAll = () => {
    handleClose();
  };

  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith(".xlsx")) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const binaryString = evt.target.result;
        const wb = XLSX.read(binaryString, { type: "binary" });

        // Get the first sheet
        const companySheet = wb.Sheets[wb.SheetNames[0]];

        // Convert sheet to JSON
        const companyData = XLSX.utils.sheet_to_json(companySheet, {
          header: 1,
        });

        const headerRow = companyData[0];
        const companyIdsIndex = headerRow.indexOf("CompanyIds");

        if (companyIdsIndex === -1) {
          console.error("CompanyIds column not found in the Excel file.");
          return;
        }

        const companyIds = companyData
          .slice(1)
          .map((row) => row[companyIdsIndex])
          .filter((id) => id !== undefined && id !== null && id !== "");

        setSelectedCompanies(companyIds);
      };
      reader.readAsBinaryString(file);
    } else {
      console.error(
        "Invalid file format. Please upload an Excel (.xlsx) file."
      );
    }
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          // width: 500,
          height: 600,
          backgroundColor: BACKGROUND_COLORS.white,
          boxShadow: 24,
          p: 1,
        }}
      >
        <Typography textAlign={"end"}>
          <IconButton onClick={handleCloseAll}>
            <CloseIcon />
          </IconButton>
        </Typography>
        <Box
          sx={{
            border: "1px solid #ddd",
            borderRadius: "3px",
            my: 0.3,
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            justifyContent: "end",
            p: 0.5,
          }}
        >
          <CustomMultiSelect
            dropdownToggleWidth={270}
            dropdownWidth={270}
            keyId="companyId"
            keyName="companyName"
            options={companyArray || []}
            selectedItems={selectedCompanies}
            setSelectedItems={setSelectedCompanies}
            title="Companies"
            height={35}
          />
          <span>OR</span>
          <TextField
            fullWidth
            size="small"
            type="file"
            label="XLSX"
            accept=".xlsx,.xls"
            InputLabelProps={{ shrink: true }}
            onChange={handleFileUpload}
            inputRef={fileInputRef}
            InputProps={{
              endAdornment: (
                <>
                  <InputAdornment position="end">
                    <Tooltip title="Clear File" placement="top">
                      <IconButton
                        onClick={handleClearFile}
                        sx={{ padding: 0 }}
                        color="error"
                      >
                        <GridClearIcon />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>

                  <InputAdornment position="end">
                    <Tooltip title="Download Samplebook" placement="top">
                      <IconButton
                        component="a"
                        href="/addCompaniesForBasket.xlsx"
                        download="addCompaniesForBasket.xlsx"
                        sx={{ padding: 0 }}
                        color="primary"
                      >
                        <DownloadIcon />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                </>
              ),
            }}
          />
          <Typography display={"flex"} gap={0.5}>
            <Button
              onClick={handleAddNewCompanies}
              size="small"
              variant={addLoading ? "outlined" : "contained"}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              {addLoading && <CircularProgress size={"1em"} />}
              Add
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={handleRemoveCompanies}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              {removeLoading && <CircularProgress size={"1em"} />}
              Remove
            </Button>
          </Typography>
        </Box>
        <Box sx={{ height: 450, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            pageSize={5}
            checkboxSelection
            density="compact"
            rowSelectionModel={selectionModal}
            onRowSelectionModelChange={handleSelectionChange}
          />
        </Box>
      </Box>
    </Modal>
  );
};

AddGridModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  usedRows: PropTypes.array,
  clientId: PropTypes.string.isRequired,
  handleFetchMainData: PropTypes.func.isRequired,
};
export default AddGridModal;
