import { useState } from "react";
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
} from "@mui/material";
import { Settings, TableChart as TableChartIcon } from "@mui/icons-material";
import PropTypes from "prop-types";
import TableCustomizationModal from "../table/TableCustomizationModal";

const CellSettings = ({ cellEdit, setCellEdit, actionType, setActionType }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleCellEditChange = (event) => {
    const { value } = event.target;

    setCellEdit(value);

    if (value === "no") {
      setActionType("");
    }
  };

  const handleActionTypeChange = (event) => {
    const { value } = event.target;
    setActionType(value);
    localStorage.setItem("tapMode", value);
  };

  return (
    <Box>
      <Tooltip title="Cell Settings">
        <IconButton onClick={handleClick} color="primary">
          <Settings />
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{ style: { width: 250 } }}
      >
        <MenuItem>
          <FormControl fullWidth size="small">
            <InputLabel>Cell Edit</InputLabel>
            <Select
              value={cellEdit}
              onChange={handleCellEditChange}
              fullWidth
              label="Cell Edit"
            >
              <MenuItem value="yes">Yes</MenuItem>
              <MenuItem value="no">No</MenuItem>
            </Select>
          </FormControl>
        </MenuItem>

        <MenuItem>
          <FormControl
            fullWidth
            size="small"
            disabled={cellEdit === "no" || !cellEdit}
          >
            <InputLabel>Action Type</InputLabel>
            <Select
              value={actionType}
              onChange={handleActionTypeChange}
              fullWidth
              label="Action Type"
            >
              <MenuItem value="singleClick">Single Click</MenuItem>
              <MenuItem value="doubleClick">Double Click</MenuItem>
            </Select>
          </FormControl>
        </MenuItem>

        <MenuItem onClick={() => {
          setModalOpen(true);
          handleClose();
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TableChartIcon fontSize="small" color="primary" />
            Customize Table
          </Box>
        </MenuItem>
      </Menu>
      <TableCustomizationModal
        open={modalOpen}
        handleClose={() => setModalOpen(false)}
      />
    </Box>
  );
};

CellSettings.propTypes = {
  cellEdit: PropTypes.string.isRequired,
  setCellEdit: PropTypes.func.isRequired,
  actionType: PropTypes.string,
  setActionType: PropTypes.func.isRequired,
};
export default CellSettings;
