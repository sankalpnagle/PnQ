import { useCallback, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  TextField,
  Tooltip,
  IconButton,
  Typography,
  Button,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { Close } from "@mui/icons-material";
import axiosInstance from "../../../../axiosConfig";
import DeleteConfirmationDialog from "../../../@core/DeleteConfirmationDialog";
import toast from "react-hot-toast";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";

const AddLogo = ({ open, setOpen }) => {
  const [file, setFile] = useState(null);
  const [logoName, setLogoName] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [row, setRow] = useState(null);
  const [insertLoading, setInsertLoading] = useState(false);

  const [rowData, setRowData] = useState([]);

  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);

  const fetchLogos = useCallback(() => {
    setLoading(true);
    axiosInstance
      .get(`/getClientLogo`)
      .then((response) => {
        setRowData(response.data.logos);
      })
      .catch((error) => {
        console.error("Error fetching logos:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (open) {
      fetchLogos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const rows = rowData?.map((logo) => ({
    id: logo.logoId,
    ...logo,
  }));

  const handleClose = () => setOpen(false);

  const handleImageUpload = (e) => {
    const selectedFile = e.target?.files[0];
    if (selectedFile && selectedFile.type === "image/png") {
      setFile(selectedFile);
    } else {
      alert("Please upload a valid PNG image");
    }
  };

  const handleInsertLogo = async (updateType) => {
    if (updateType === "U" && (!file || !logoName)) {
      toast("Please provide a logo name and select a logo file.");
      return;
    }

    try {
      setInsertLoading(true);
      const requestData = new FormData();
      requestData.append("uploadFile", file);

      const params = {
        logoName: updateType === "U" ? logoName : row.logoName,
        updateType,
      };

      if (updateType === "D") params.logoPath = row.logoPath;

      const response = await axiosInstance.post(
        `/updateAllClientLogos`,
        updateType === "U" && requestData,
        {
          headers: updateType === "U" && {
            "Content-Type": "multipart/form-data",
          },
          params,
        }
      );

      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        if (updateType === "U") {
          setLogoName("");
          setFile(null);
          fileInputRef.current.value = "";
          fetchLogos();
        } else if (updateType === "D") {
          const updatedRows = rowData.filter((r) => r.logoId !== row.logoId);
          setRowData(updatedRows);
          setDeleteOpen(false);
        }
      }
    } catch (error) {
      console.log("Error uploading logo:", error);
    } finally {
      setInsertLoading(false);
    }
  };

  const handleDeleteOpen = (row) => {
    setRow(row);
    setDeleteOpen(true);
  };
  const handleDeleteClose = () => {
    setDeleteOpen(false);
  };

  const columns = [
    {
      field: "action",
      headerName: "Action",
      renderCell: (params) => (
        <IconButton onClick={() => handleDeleteOpen(params.row)} color="error">
          <DeleteIcon />
        </IconButton>
      ),
      width: 100,
    },
    {
      field: "url",
      headerName: "Logo",
      renderCell: (params) => (
        <Tooltip
          title={
            <img src={params.value} alt="logo" style={{ width: "200px" }} />
          }
        >
          <img src={params.value} alt="logo" style={{ width: "50px" }} />
        </Tooltip>
      ),
      width: 150,
    },
    { field: "logoName", headerName: "Logo Name", width: 200 },
  ];

  return (
    <BaseSlideModal open={open} onClose={handleClose} size="sm" height={"89vh"}>
      {/* header */}
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Add New Logo</h2>
        <IconButton onClick={() => setOpen(false)}>
          <Close />
        </IconButton>
      </Box>
      <Typography component={"div"}>
        <TextField
          fullWidth
          label="Client Id as Logo Name"
          size="small"
          value={logoName}
          onChange={(e) => setLogoName(e.target.value)}
        />
        <TextField
          fullWidth
          type="file"
          size="small"
          inputRef={fileInputRef}
          InputLabelProps={{ shrink: true }}
          inputProps={{ accept: "image/png" }}
          onChange={handleImageUpload}
          label="Upload PNG Logo"
          variant="outlined"
          margin="normal"
        />
        <Button
          size="small"
          variant="contained"
          fullWidth
          onClick={() => handleInsertLogo("U")}
          disabled={insertLoading}
        >
          Add
        </Button>
      </Typography>

      <Box sx={{ height: 400, width: "100%", marginTop: 2 }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          slots={{ toolbar: BaseToolbar }}
        />
      </Box>
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={handleDeleteClose}
        onDelete={() => handleInsertLogo("D")}
      />
    </BaseSlideModal>
  );
};

// Define prop types
AddLogo.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
};

export default AddLogo;
