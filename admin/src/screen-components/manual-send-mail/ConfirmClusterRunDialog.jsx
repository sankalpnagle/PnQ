import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import PropTypes from "prop-types";

const ConfirmClusterRunDialog = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <WarningAmberIcon sx={{ color: "#f1c40f" }} />
          <span>Confirm Cluster Run</span>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="textPrimary">
          This cluster running will increase AI usage. If unnecessary, it will
          increase billing.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button onClick={onConfirm} variant="contained" color="error">
          Proceed Anyway
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ConfirmClusterRunDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};
export default ConfirmClusterRunDialog;
