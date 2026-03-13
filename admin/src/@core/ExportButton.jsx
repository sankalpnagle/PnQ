import PropTypes from "prop-types";
import * as XLSX from "xlsx";
import DownloadIcon from "@mui/icons-material/Download";
import { Button } from "@mui/material";
import toast from "react-hot-toast";

const ExportButton = ({ data, filename }) => {
  //   if (!Array.isArray(data) || data.length === 0) return null;

  const exportToCSV = () => {
    if (!Array.isArray(data) || data.length === 0)
      return toast("No data found");
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(","), // header row
      ...data.map((row) =>
        headers
          .map(
            (field) => `"${(row[field] ?? "").toString().replace(/"/g, '""')}"` // escape quotes
          )
          .join(",")
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={exportToCSV}
        startIcon={<DownloadIcon />}
      >
        EXPORT
      </Button>
    </>
  );
};

ExportButton.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  filename: PropTypes.string,
};

ExportButton.defaultProps = {
  filename: "data_export",
};

export default ExportButton;
