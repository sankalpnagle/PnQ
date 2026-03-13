import { useState } from "react";
import { Modal, Box, Typography, IconButton } from "@mui/material";

// ** components
import FirstSection from "../../../screen-components/qc2/print/editModal/components/FirstSection";
import SecondSection from "./components/SecondSection";

// ** third party imports
import PropTypes from "prop-types";
import { Close } from "@mui/icons-material";
import Layout from "../../../@core/edit-layout/Layout";
import ArticleView from "./components/ArticleView";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "99vw",
  height: "99vh",
  overflow: "scroll",
  bgcolor: "background.paper",
  border: "1px solid var(--border)",
  boxShadow: 24,
  p: 1,
};

export default function EditModal({
  open,
  handleClose,
  selectedArticle,
  editedSingleArticle,
  setEditedSingleArticle,
  tableData,
  setTableData,
}) {
  const [selectedLayout, setSelectedLayout] = useState({
    id: "full view",
    name: "Full View",
    comps: { header: "left", table: "left", view: "right" },
  });

  const [selectedClient, setSelectedClient] = useState("");

  return (
    <div
      style={{
        height: "800px !important",
        overflow: "scroll",
      }}
    >
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Box
            display={"flex"}
            alignItems={"center"}
            justifyContent={"space-between"}
          >
            <Typography variant="h1" fontSize={"1em"}>
              Edit Articles
            </Typography>
            <Typography
              component={"div"}
              sx={{ display: "flex", alignItems: "center" }}
            >
              <Layout
                selectedLayout={selectedLayout}
                setSelectedLayout={setSelectedLayout}
              />
              <IconButton onClick={handleClose}>
                <Close />
              </IconButton>
            </Typography>
          </Box>
          {selectedLayout.id === "full view" && (
            <Box
              sx={{
                display: "flex",
                gap: 1,
                width: "100%",
              }}
            >
              {/* half section */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexDirection: "column",
                  width: "50%",
                }}
              >
                <FirstSection
                  selectedArticle={selectedArticle}
                  setEditedSingleArticle={setEditedSingleArticle}
                  selectedLayout={selectedLayout}
                  isNonTag
                />
                <SecondSection
                  selectedClient={selectedClient}
                  setSelectedClient={setSelectedClient}
                  selectedArticle={selectedArticle}
                  editedSingleArticle={editedSingleArticle}
                  tableData={tableData}
                  setTableData={setTableData}
                />
              </Box>
              {/* article view */}
              <ArticleView selectedArticle={selectedArticle} />
            </Box>
          )}

          {selectedLayout.id === "full" && (
            <Box>
              <FirstSection
                selectedArticle={selectedArticle}
                setEditedSingleArticle={setEditedSingleArticle}
                selectedLayout={selectedLayout}
                isNonTag
              />
              <SecondSection
                selectedClient={selectedClient}
                setSelectedClient={setSelectedClient}
                selectedArticle={selectedArticle}
                editedSingleArticle={editedSingleArticle}
                tableData={tableData}
                setTableData={setTableData}
              />
              <ArticleView selectedArticle={selectedArticle} />
            </Box>
          )}

          {selectedLayout.id === "standard" && (
            <Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <FirstSection
                  selectedArticle={selectedArticle}
                  setEditedSingleArticle={setEditedSingleArticle}
                  selectedLayout={selectedLayout}
                  isNonTag
                />
                <ArticleView selectedArticle={selectedArticle} />
              </Box>
              <SecondSection
                selectedClient={selectedClient}
                setSelectedClient={setSelectedClient}
                selectedArticle={selectedArticle}
                editedSingleArticle={editedSingleArticle}
                tableData={tableData}
                setTableData={setTableData}
              />
            </Box>
          )}
        </Box>
      </Modal>
    </div>
  );
}

EditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  selectedArticle: PropTypes.array.isRequired,
  editedSingleArticle: PropTypes.array.isRequired,
  setEditedSingleArticle: PropTypes.func.isRequired,
  tableData: PropTypes.array.isRequired,
  setTableData: PropTypes.func.isRequired,
};
