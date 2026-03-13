import { Box, Typography, Divider, IconButton, useTheme } from "@mui/material";
import { makeStyles } from "@mui/styles";
import CloseIcon from "@mui/icons-material/Close";

// ** components
import FirstSection from "./components/FirstSection";
import SecondSection from "./components/SecondSection";

// ** third party imports
import PropTypes from "prop-types";
import { useState } from "react";
// import Layout from "../../@core/edit-layout/Layout";
import ArticleView from "./components/ArticleView";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import Layout from "../../../../@core/edit-layout/Layout";
// import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },

  clientForm: {
    width: 300,
  },
  menuPaper: {
    maxHeight: 200,
    width: 200,
    background: "var(--background)",
  },
  iframe: {
    width: "100%",
    height: "100%",
    border: "none",
  },
}));

export default function EditModal({
  open,
  handleClose,
  selectedArticle,
  editedSingleArticle,
  setEditedSingleArticle,
  selectedClient,
}) {
  const theme = useTheme();
  const classes = useStyle();
  const [selectedLayout, setSelectedLayout] = useState({
    id: "full",
    name: "Full Layout",
    comps: { header: "full", table: "full", view: "full" },
  });

  return (
    <BaseSlideModal open={open} onClose={handleClose} size="xxl">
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
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <Layout
            selectedLayout={selectedLayout}
            setSelectedLayout={setSelectedLayout}
          />
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Typography>
      </Box>
      {selectedLayout.id === "full" && (
        <Box
          sx={{
            width: "100%",
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: "4px",
            p: 1,
          }}
        >
          <FirstSection
            classes={classes}
            selectedArticle={selectedArticle}
            editedSingleArticle={editedSingleArticle}
            setEditedSingleArticle={setEditedSingleArticle}
            selectedLayout={selectedLayout}
          />
          <Divider sx={{ my: 1 }} />
          <SecondSection
            selectedClient={selectedClient}
            selectedArticle={selectedArticle}
          />
          <ArticleView selectedArticle={selectedArticle} />
        </Box>
      )}
      {selectedLayout.id === "standard" && (
        <Box sx={{ display: "flex", gap: 1, width: "100%" }}>
          <Typography
            component={"div"}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
              width: "70%",
            }}
          >
            <FirstSection
              classes={classes}
              selectedArticle={selectedArticle}
              editedSingleArticle={editedSingleArticle}
              setEditedSingleArticle={setEditedSingleArticle}
              selectedLayout={selectedLayout}
            />
            <Divider sx={{ my: 1 }} />
            <SecondSection
              selectedClient={selectedClient}
              selectedArticle={selectedArticle}
            />
          </Typography>
          <Box sx={{ width: "30%" }}>
            <ArticleView selectedArticle={selectedArticle} />
          </Box>
        </Box>
      )}
      {selectedLayout.id === "full view" && (
        <Typography>Layout not available</Typography>
      )}
    </BaseSlideModal>
  );
}

EditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  selectedArticle: PropTypes.array.isRequired,
  editedSingleArticle: PropTypes.array.isRequired,
  setEditedSingleArticle: PropTypes.func.isRequired,
  selectedClient: PropTypes.object,
};
