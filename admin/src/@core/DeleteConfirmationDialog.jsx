import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Typography,
  Box,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import axiosInstance from "../../axiosConfig";

const DeleteConfirmationDialog = ({ open, onClose, onDelete }) => {
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const userVerification = async () => {
    try {
      setVerificationLoading(true);
      const data = { password };
      const response = await axiosInstance.post(`/auth/validateUser`, data);
      setVerificationLoading(false);
      return response.data.status;
    } catch (error) {
      setVerificationLoading(false);
      toast.error("Error: " + error.message);
    }
  };

  const handleDelete = async () => {
    const isValidUser = await userVerification();
    if (isValidUser) {
      onDelete();
      setPassword("");
    } else {
      toast.error("Invalid password. Please try again.");
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword((prevShowPassword) => !prevShowPassword);
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Confirm Delete</DialogTitle>
      <DialogContent>
        <Typography variant="body1" gutterBottom>
          Are you sure you want to delete this item? This action cannot be
          undone.
        </Typography>
        <Typography variant="body2" gutterBottom>
          Please enter your password to confirm:
        </Typography>
        <Box
          component="form"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <TextField
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            size="small"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}{" "}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onClose}
          color="primary"
          size="small"
          variant="outlined"
        >
          Cancel
        </Button>
        <Button
          onClick={handleDelete}
          color="error"
          disabled={!password}
          size="small"
          variant="outlined"
          sx={{ display: "flex", alignItems: "center", gap: 2 }}
        >
          {verificationLoading && <CircularProgress size={"1em"} />}
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
};

DeleteConfirmationDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
export default DeleteConfirmationDialog;
