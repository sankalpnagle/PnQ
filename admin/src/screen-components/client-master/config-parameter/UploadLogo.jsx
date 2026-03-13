import PropTypes from "prop-types";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import { useRef, useState } from "react";
import axiosInstance from "../../../../axiosConfig";
import toast from "react-hot-toast";

const UploadLogo = ({ clientId, logoUrl, fetchData }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      console.log("No file selected");
      return;
    }

    const formData = new FormData();
    formData.append("uploadFile", selectedFile);

    try {
      setLoading(true);
      const response = await axiosInstance.post(
        `/uploadClientLogo?clientId=${clientId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (response.data) {
        toast.success("Logo uploaded successfully");
        setFilePreview(null);
        fetchData();
      }
    } catch (error) {
      console.log("Error uploading file", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{ display: "flex", alignItems: "center", gap: 1, width: 600, py: 1 }}
    >
      <TextField
        inputRef={fileInputRef}
        type="file"
        size="small"
        fullWidth
        label="PNG Only"
        InputLabelProps={{ shrink: true }}
        inputProps={{ accept: ".png" }}
        onChange={handleFileChange}
        InputProps={{
          endAdornment: selectedFile && (
            <InputAdornment position="end">
              <IconButton onClick={handleClearFile} color="error">
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      <Button
        size="small"
        variant="outlined"
        onClick={handleUpload}
        disabled={loading}
      >
        <AddIcon />
      </Button>
      <Box
        component="img"
        src={filePreview || logoUrl}
        alt="logo"
        sx={{
          position: "relative",
          width: 100,
          height: 100,
          border: "1px solid #ddd",
          borderRadius: "8px",
          boxShadow: 2,
          transition: "box-shadow 0.3s ease-in-out",
          "&:hover": {
            boxShadow: 4,
          },
          // optional animation if you want to mimic animate-image-border
          "@keyframes imageBorder": {
            "0%": { borderColor: "var(--primary)" },
            "50%": { borderColor: "var(--primary-light)" },
            "100%": { borderColor: "var(--primary)" },
          },
          animation: "imageBorder 3s infinite",
        }}
      />
    </Box>
  );
};

UploadLogo.propTypes = {
  clientId: PropTypes.string.isRequired,
  logoUrl: PropTypes.string,
  fetchData: PropTypes.func,
};
export default UploadLogo;
