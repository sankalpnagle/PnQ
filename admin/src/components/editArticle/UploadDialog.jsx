import PropTypes from "prop-types";
import Typography from "@mui/material/Typography";
import Details from "./DetailSection";
import ArticleView from "./ArticleView";
import Box from "@mui/material/Box";
import ClientSection from "./ClientSection";
import { Divider, Grid, IconButton, Paper } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { BACKGROUND_COLORS } from "../../constants/colors";

const UploadDialog = ({ open, handleClose, selectedRow, selectedClient }) => {
  return (
    <BaseSlideModal open={open} onClose={handleClose} size="xxl">
      {/* <Box sx={style}> */}
      {/* <ModalMotionWrapper> */}
      <Typography
        display={"flex"}
        alignItems={"center"}
        justifyContent={"space-between"}
      >
        <Typography>Article Edit</Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Typography>

      <Box sx={{ height: "100vh", p: 1, bgcolor: BACKGROUND_COLORS.lightGray }}>
        <Grid container sx={{ height: "100%" }} spacing={1}>
          <Grid item xs={12} md={6} sx={{ height: "100%" }}>
            <Paper
              elevation={2}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                p: 2,
                borderRadius: 2,
                boxShadow: "0px 4px 10px rgba(0,0,0,0.05)",
                backgroundColor: BACKGROUND_COLORS.white,
              }}
            >
              <Details selectedRow={selectedRow} />
              <Divider sx={{ my: 1 }} />
              <ClientSection
                selectedArticle={selectedRow}
                selectedClient={selectedClient}
              />
            </Paper>
          </Grid>
          <Grid item xs={12} md={6} sx={{ height: "100%" }}>
            <Paper
              elevation={2}
              sx={{
                height: "100%",
                p: 2,
                borderRadius: 2,
                boxShadow: "0px 4px 10px rgba(0,0,0,0.05)",
                backgroundColor: BACKGROUND_COLORS.white,
              }}
            >
              <ArticleView selectedArticle={selectedRow} />
            </Paper>
          </Grid>
        </Grid>
      </Box>
      {/* </ModalMotionWrapper> */}
      {/* </Box> */}
    </BaseSlideModal>
  );
};

UploadDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  selectedRow: PropTypes.object,
  selectedClient: PropTypes.string,
};

export default UploadDialog;
