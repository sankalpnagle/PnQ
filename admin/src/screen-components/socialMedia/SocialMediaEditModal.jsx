import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { Modal, Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SocialMediaTabs from "./SocialMediaTabs";
import QueryBox from "./QueryBox";
import QueryCard from "./QueryCard";
import axiosInstance from "../../../axiosConfig";
import ActionBar from "./ActionBar";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  height: "99vh",
  width: "99vw",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 1,
};

const SocialMediaEditModal = ({
  open,
  handleClose,
  selectedRow,
  fromWhere,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [query, setQuery] = useState("");

  //  fetch queries using tab value
  const fetchQueries = async () => {
    try {
      const params = {
        clientId: selectedRow?.clientId,
      };
      const response = await axiosInstance.get(`/queriesForClient`, {
        params,
      });
      console.log(response);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    if (open) fetchQueries();
  }, [tabValue, fromWhere, open]);
  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <Box sx={modalStyle}>
        <Typography
          component={"div"}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"space-between"}
        >
          <h2 id="modal-title">Edit Social Media</h2>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Typography>

        <SocialMediaTabs tabValue={tabValue} setTabValue={setTabValue} />
        <ActionBar
          selectedRow={selectedRow}
          fromWhere={fromWhere}
          query={query}
          tabValue={tabValue}
        />
        <Box
          sx={{
            border: "1px solid #ccc",
            borderRadius: "3px",
            padding: 1,
            mt: 1,
          }}
        >
          <QueryBox value={query} setValue={setQuery} tabValue={tabValue} />
          <QueryCard query={query} setQuery={setQuery} />
        </Box>
      </Box>
    </Modal>
  );
};

// PropTypes validation
SocialMediaEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  selectedRow: PropTypes.object,
  fromWhere: PropTypes.string,
};

export default SocialMediaEditModal;
