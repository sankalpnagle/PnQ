import { Box, Typography, Tabs, Tab, IconButton } from "@mui/material";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import AddEditClient from "./AddEditClient";
import AddEditAdmin from "./AddEditAdmin";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";

const UserAddEditModal = ({ open, handleClose, row, fromWhere }) => {
  const [value, setValue] = useState(0);
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  // * set value according to the user
  useEffect(() => {
    if (row && fromWhere === "Edit") {
      let localValue = row?.userType === "US" ? 1 : 0;
      setValue(localValue);
    }
  }, [fromWhere, row]);
  return (
    <BaseSlideModal open={open} onClose={handleClose} height={"85vh"}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          id="modal-modal-title"
          variant="h6"
          component="h2"
          fontSize={"1em"}
        >
          Edit User
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ border: "1px solid var(--border)", borderRadius: "3px", padding: 1 }}>
        {fromWhere === "Add" && (
          <Tabs value={value} onChange={handleChange}>
            <Tab label="Client" />
            <Tab label="Admin" />
          </Tabs>
        )}

        {value === 0 ? (
          <AddEditClient
            handleClose={handleClose}
            fromWhere={fromWhere}
            row={row}
            open={open}
          />
        ) : (
          <AddEditAdmin
            handleClose={handleClose}
            activeTab={value}
            fromWhere={fromWhere}
            row={row}
          />
        )}
      </Box>
    </BaseSlideModal>
  );
};

UserAddEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.object,
  fromWhere: PropTypes.string,
};
export default UserAddEditModal;
