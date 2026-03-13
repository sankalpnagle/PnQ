import {
  Box,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";

// *icons
import DoneAllIcon from "@mui/icons-material/DoneAll";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from "@mui/icons-material/Check";
import FormGrid from "../research-components/FieldFilters";
import HeaderForEdits from "../research-dropdowns/table-dropdowns/HeaderForEdits";
import SuggestionTextField from "../../screen-components/qc2/combine/SuggestionTextField";

const ApplyFilterComp = (props) => {
  const {
    handleApplyChanges,
    applyLoading,
    postingLoading,
    handlePostData = () => {},
    selectedRowData = [],
    handleAcceptAuto,
    handleDialogOpen,
    filterBoxState,
    category,
    setCategory,
    prominence,
    setProminence,
    subject,
    setSubject,
    customSubjects,
    setCustomSubjects,
    reportingTone,
    setReportingTone,
    editRow,
    handleEditRowChange,
    classes,
    editValue,
    setEditValue,
    totalRecords = [],
  } = props;

  return (
    <Box>
      <Grid container spacing={2} pl={1}>
        {/* Apply Changes Button */}
        <Grid item>
          <Tooltip title="Apply">
            <IconButton
              size="small"
              color="primary"
              onClick={handleApplyChanges}
              disabled={applyLoading}
            >
              {applyLoading ? (
                <CircularProgress size={"1em"} />
              ) : (
                <DoneAllIcon />
              )}
            </IconButton>
          </Tooltip>
        </Grid>

        {/* Save, Accept Auto, Delete Buttons */}
        <Grid item>
          <Tooltip title="Save">
            <IconButton
              size="small"
              color="primary"
              disabled={postingLoading}
              onClick={async () => {
                await handlePostData();
              }}
            >
              {postingLoading ? (
                <CircularProgress size={"1em"} />
              ) : (
                <SaveIcon />
              )}
            </IconButton>
          </Tooltip>
        </Grid>
        <Grid item>
          <Tooltip title="Accept Auto">
            <IconButton
              size="small"
              disabled={!selectedRowData.length}
              onClick={handleAcceptAuto}
            >
              <CheckIcon />
            </IconButton>
          </Tooltip>
        </Grid>
        <Grid item>
          <Tooltip title="Delete">
            <span>
              <IconButton
                size="small"
                color="error"
                disabled={!selectedRowData.length}
                onClick={handleDialogOpen}
              >
                <DeleteIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Grid>
      </Grid>
      <Box
        sx={{
          p: 0.5,
          display: filterBoxState.collapsed ? "none" : "",
        }}
      >
        <Typography
          color={"primary"}
          fontSize={"0.8em"}
          fontWeight={500}
          textAlign={"end"}
        >
          {totalRecords.length} <span>Records</span>
        </Typography>
        {/* fields */}
        <FormGrid
          category={category}
          setCategory={setCategory}
          prominence={prominence}
          setProminence={setProminence}
          reportingTone={reportingTone}
          setReportingTone={setReportingTone}
          subject={subject}
          setSubject={setSubject}
          customSubjects={customSubjects}
          setCustomSubjects={setCustomSubjects}
        />
        <Divider sx={{ my: 1 }} />
        <HeaderForEdits
          editRow={editRow}
          handleEditRowChange={handleEditRowChange}
          classes={classes}
          pageType={"print"}
        />
        <SuggestionTextField
          editValue={editValue}
          setEditValue={setEditValue}
          showSuggestions={editRow === "remarks"}
          accesskey="remarks"
        />
      </Box>
    </Box>
  );
};

ApplyFilterComp.propTypes = {
  handleApplyChanges: PropTypes.func.isRequired,
  applyLoading: PropTypes.bool.isRequired,
  postingLoading: PropTypes.bool.isRequired,
  handlePostData: PropTypes.func,
  selectedRowData: PropTypes.array,
  handleAcceptAuto: PropTypes.func.isRequired,
  handleDialogOpen: PropTypes.func.isRequired,
  filterBoxState: PropTypes.object.isRequired,
  category: PropTypes.string.isRequired,
  setCategory: PropTypes.func.isRequired,
  prominence: PropTypes.string.isRequired,
  setProminence: PropTypes.func.isRequired,
  subject: PropTypes.string.isRequired,
  setSubject: PropTypes.func.isRequired,
  customSubjects: PropTypes.array.isRequired,
  setCustomSubjects: PropTypes.func.isRequired,
  reportingTone: PropTypes.string.isRequired,
  setReportingTone: PropTypes.func.isRequired,
  editRow: PropTypes.string.isRequired,
  handleEditRowChange: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  editValue: PropTypes.string,
  setEditValue: PropTypes.func.isRequired,
  totalRecords: PropTypes.array.isRequired,
};
export default ApplyFilterComp;
