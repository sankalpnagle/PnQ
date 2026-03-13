import PropTypes from "prop-types";
import { Button } from "@mui/material";
import { AiOutlineDownload } from "react-icons/ai";

const ExportButton = ({
  handleExportToExcel,
  articleData = [],
  competitionData = [],
}) => {
  return (
    <Button
      display={"flex"}
      alignItems={"center"}
      onClick={handleExportToExcel}
      size="small"
      variant="outlined"
      disabled={articleData.length === 0 || competitionData.length === 0}
      startIcon={<AiOutlineDownload />}
    >
      EXPORT
    </Button>
  );
};

ExportButton.propTypes = {
  handleExportToExcel: PropTypes.func.isRequired,
  articleData: PropTypes.array,
  competitionData: PropTypes.array,
};

export default ExportButton;
