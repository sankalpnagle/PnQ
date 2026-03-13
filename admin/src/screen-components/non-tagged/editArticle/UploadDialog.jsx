import PropTypes from "prop-types";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import Typography from "@mui/material/Typography";
import Details from "./DetailSection";
import ArticleView from "./ArticleView";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import ClientSection from "./ClientSection";
import { IconButton, Stack } from "@mui/material";
import { Close } from "@mui/icons-material";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "99vw",
  height: "99vh",
  overflow: "scroll",
  bgcolor: "background.paper",
  border: "1px solid var(--foreground)",
  boxShadow: 24,
};

const UploadDialog = ({
  open,
  handleClose,
  selectedRow,
  setFetchAfterSave,
  tableData,
  setTableData,
}) => {
  const socialFeedId = selectedRow?.socialFeedId;

  const handleSecondaryClose = () => {
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleSecondaryClose}>
      <Box sx={style}>
        <DialogTitle
          display={"flex"}
          alignItems={"center"}
          justifyContent={"space-between"}
        >
          <Typography> Article Edit</Typography>
          <IconButton onClick={handleSecondaryClose}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Stack direction={"row"} spacing={2} py={1}>
              {/* header */}
              <Details socialFeedId={socialFeedId} />
              {/* article view */}
              <ArticleView selectedArticle={selectedRow} />
            </Stack>
            {/* detail table */}
            <ClientSection
              selectedArticle={selectedRow}
              setFetchAfterSave={setFetchAfterSave}
              tableData={tableData}
              setTableData={setTableData}
            />
          </Box>
        </DialogContent>
      </Box>
    </Modal>
  );
};

UploadDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  setFetchAfterSave: PropTypes.func.isRequired,
  selectedRow: PropTypes.object.isRequired,
  tableData: PropTypes.array.isRequired,
  setTableData: PropTypes.func.isRequired,
};

export default UploadDialog;
