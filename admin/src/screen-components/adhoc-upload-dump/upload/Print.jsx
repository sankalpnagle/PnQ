import PropTypes from "prop-types";
import { Paper } from "@mui/material";
import PrintControl from "./PrintControl";

const Print = () => {
  return (
    <Paper sx={{ p: 1 }}>
      <PrintControl />
    </Paper>
  );
};

Print.propTypes = {
  buttonsPermission: PropTypes.object,
};
export default Print;
