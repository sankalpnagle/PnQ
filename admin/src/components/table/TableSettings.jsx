import React, { useState } from "react";
import { IconButton, Tooltip, Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import { Settings as SettingsIcon, TableChart as TableChartIcon } from "@mui/icons-material";
import TableCustomizationModal from "./TableCustomizationModal";

const TableSettings = () => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleOpenModal = () => {
        setModalOpen(true);
        handleClose();
    };

    return (
        <>
            <Tooltip title="Table Settings">
                <IconButton onClick={handleClick} color="primary">
                    <SettingsIcon />
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
            >
                <MenuItem onClick={handleOpenModal}>
                    <ListItemIcon>
                        <TableChartIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Customize Table</ListItemText>
                </MenuItem>
            </Menu>
            <TableCustomizationModal
                open={modalOpen}
                handleClose={() => setModalOpen(false)}
            />
        </>
    );
};

export default TableSettings;
