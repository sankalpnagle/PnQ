import PropTypes from "prop-types";
import { useRef, useState } from "react";
import { TextField, IconButton, InputAdornment } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import ClearIcon from "@mui/icons-material/Clear";
import * as XLSX from "xlsx";
import { snack } from "../../../@core/providers/SnackProvider";

const ExcelUploadInput = ({ setData }) => {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");

  const tvRequired = [
    "Channel",
    "CompanyIdsCommaSeparated",
    "Headline",
    "ArticleDate",
  ];

  const handleFileChange = (e) => {
    const tab_name = "TV";
    const file = e.target.files?.[0];

    if (file && file.name.endsWith(".xlsx")) {
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = (evt) => {
        const data = evt.target.result;
        const workbook = XLSX.read(data, { type: "binary" });

        // Get the sheet by name
        const worksheet = workbook.Sheets[tab_name];
        if (!worksheet) {
          snack.error(`Sheet "${tab_name}" not found in file`);
          return;
        }

        // Convert sheet to JSON with headers as keys
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        const headers = Object.keys(jsonData[0] || {});

        // 1️⃣ Validate missing required headers
        const missingHeaders = tvRequired.filter(
          (col) => !headers.includes(col)
        );

        // 2️⃣ Validate empty required fields in each row
        const rowErrors = [];
        jsonData.forEach((row, rowIndex) => {
          tvRequired.forEach((col) => {
            if (!row[col] || row[col].toString().trim() === "") {
              rowErrors.push(`Row ${rowIndex + 2}: "${col}" is empty`);
            }
          });
        });

        // Collect errors
        if (missingHeaders.length > 0 || rowErrors.length > 0) {
          const allErrors = [
            ...(missingHeaders.length > 0
              ? [`Missing headers: ${missingHeaders.join(", ")}`]
              : []),
            ...rowErrors,
          ];

          snack.error(allErrors.join(" | "));
          return;
        }

        // ✅ Helper: Excel serial → YYYY-MM-DD string
        const excelToDateStr = (serial) => {
          if (typeof serial !== "number") return serial; // leave text as is
          const utcDays = Math.floor(serial - 25569); // days since 1970-01-01
          const utcValue = utcDays * 86400;
          const date = new Date(utcValue * 1000);
          return date.toISOString().split("T")[0];
        };

        // ✅ If no errors, set data with converted dates
        const withIds = jsonData.map((row, index) => ({
          id: index + 1, // unique id for DataGrid
          ...row,
          ArticleDate: excelToDateStr(row.ArticleDate),
          telecastTime: excelToDateStr(row.telecastTime),
        }));

        setData(withIds);
      };
      reader.readAsBinaryString(file);
    } else {
      e.target.value = "";
    }
  };

  const handleClear = () => {
    setFileName("");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/mediaUpload.xlsx";
    link.download = "mediaUpload.xlsx";
    link.click();
  };

  return (
    <TextField
      type="file"
      inputRef={inputRef}
      onChange={handleFileChange}
      label="Upload XLSX"
      InputLabelProps={{ shrink: true }}
      InputProps={{
        inputProps: { accept: ".xlsx" },
        endAdornment: (
          <InputAdornment position="end">
            <IconButton onClick={handleDownload} edge="end" color="primary">
              <DownloadIcon />
            </IconButton>
            <IconButton onClick={handleClear} edge="end" color="error">
              <ClearIcon />
            </IconButton>
          </InputAdornment>
        ),
      }}
      sx={{ width: 400 }}
      size="small"
    />
  );
};

ExcelUploadInput.propTypes = {
  setData: PropTypes.func,
};
export default ExcelUploadInput;
