import { Close } from "@mui/icons-material";
import {
  Modal,
  Box,
  Typography,
  IconButton,
  TextField,
  Button,
} from "@mui/material";
import AddBulkClientTable from "./add-bulk-client/AddBulkClientTable";

const borderStyle = {
  border: "1px solid #ccc",
  borderRadius: "4px",
  px: 1,
};
const AddBulkClients = ({ open, setOpen }) => {
  const handleClose = () => setOpen(false);

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 2,
          overflow: "auto",
        }}
      >
        {/* header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            ...borderStyle,
          }}
        >
          <Typography variant="h2" fontSize={"1em"}>
            Add Bulk Clients
          </Typography>
          <IconButton onClick={() => setOpen(false)}>
            <Close />
          </IconButton>
        </Box>
        {/* controls */}
        <Box
          sx={{
            ...borderStyle,
            my: 1,
            py: 0.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <TextField
            type="file"
            label="XLSX"
            InputLabelProps={{ shrink: "true" }}
            size="small"
          />
          <Button size="small" variant="outlined">
            Parse
          </Button>
          <Button size="small" variant="outlined">
            Save
          </Button>
          <Button size="small" variant="outlined">
            Clear
          </Button>
        </Box>
        <AddBulkClientTable />
      </Box>
    </Modal>
  );
};

export default AddBulkClients;
