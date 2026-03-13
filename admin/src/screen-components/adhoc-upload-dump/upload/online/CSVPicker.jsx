import { useState } from "react";
import * as XLSX from "xlsx";
import {
  Box,
  Typography,
  TextField,
  IconButton,
  InputAdornment,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import ClearIcon from "@mui/icons-material/Clear";
import { snack } from "../../../../@core/providers/SnackProvider";
import { BACKGROUND_COLORS } from "../../../../constants/colors";

const requiredColumns = [
  // "headline",
  "link",
  "companyId",
  "languageCode",
  "date",
];

const parseDate = (val) => {
  // Accept JS Date objects
  if (val instanceof Date && !isNaN(val)) {
    return val.toISOString().split("T")[0];
  }

  // Accept Excel serial numbers (common when using raw: true)
  if (typeof val === "number") {
    // Excel's epoch starts at 1899-12-31. Convert serial to JS date.
    try {
      const utcDays = Math.floor(val - 25569);
      const utcValue = utcDays * 86400; // seconds
      const dateInfo = new Date(utcValue * 1000);
      if (!isNaN(dateInfo)) return dateInfo.toISOString().split("T")[0];
    } catch (e) {
      return null;
    }
  }

  if (typeof val !== "string") {
    return null;
  }

  const trimmed = val.trim();
  // Strictly match DD.MM.YYYY (two digits for day/month and four for year)
  const match = trimmed.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);

  if (!match) return null;

  const [, dStr, mStr, yStr] = match;
  const day = Number(dStr);
  const month = Number(mStr);
  const year = Number(yStr);

  // Basic range checks
  if (
    day < 1 ||
    day > 31 ||
    month < 1 ||
    month > 12 ||
    year < 1900 ||
    year > 3000
  ) {
    return null;
  }

  // Build a UTC date to avoid timezone shifts
  const date = new Date(Date.UTC(year, month - 1, day));

  // Validate that JS didn't auto-correct an impossible date (e.g. 31.02.2025)
  if (
    date.getUTCDate() !== day ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCFullYear() !== year
  ) {
    return null;
  }

  return date.toISOString().split("T")[0]; // returns YYYY-MM-DD
};

export function useCSVPicker() {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Get headers first to check for required columns
      const headerRow = [];
      const range = XLSX.utils.decode_range(worksheet["!ref"]);
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: range.s.r, c: C });
        const cell = worksheet[cellAddress];
        headerRow.push(cell ? cell.v : "");
      }

      // Check for required columns
      const missingColumns = requiredColumns.filter(
        (col) => !headerRow.includes(col),
      );

      if (missingColumns.length > 0) {
        setError(`Missing required columns: ${missingColumns.join(", ")}`);
        setData([]);
        setFileName("");
        return;
      }

      // Parse the data
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
        raw: true, // Get raw values to handle dates properly
      });

      const invalidRows = [];
      const parsedData = jsonData
        .map((row, index) => {
          // Check for missing required fields
          const missingFields = requiredColumns.filter(
            (col) => !row[col] && row[col] !== 0,
          );

          if (missingFields.length > 0) {
            invalidRows.push({
              row: index + 2,
              value: `Missing fields: ${missingFields.join(", ")}`,
            });
            return null;
          }

          // Parse date
          let parsedDate = null;
          try {
            parsedDate = parseDate(row.date);
          } catch (e) {
            parsedDate = null;
          }

          console.log("Date parsing:", { input: row.date, output: parsedDate });

          if (!parsedDate) {
            invalidRows.push({
              row: index + 2,
              column: "date",
              value: row.date,
            });
            return null;
          }

          return {
            id: `${Date.now()}-${index}`,
            headline: String(row.headline),
            link: String(row.link),
            companyId: String(row.companyId),
            languageCode: String(row.languageCode),
            date: parsedDate,
            status: "Ready For Check",
          };
        })
        .filter(Boolean); // Remove null entries

      if (invalidRows.length > 0) {
        const messages = invalidRows.map((r) => {
          if (r.column) return `Row ${r.row} (${r.column}): ${r.value}`;
          return `Row ${r.row}: ${r.value}`;
        });
        setError(messages.join("; "));
        setData([]);
        setFileName("");
        return;
      }

      setError("");
      setData(parsedData);
      setFileName(file.name);
    } catch (err) {
      console.error("File parsing error:", err);
      setError("Failed to parse file");
      setData([]);
      setFileName("");
    }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/adhocOnlineSampleBook.xlsx";
    link.download = "adhocOnlineSampleBook.xlsx";
    link.click();
  };

  const handleClear = () => {
    setData([]);
    setFileName("");
    setError("");
    const input = document.getElementById("csv-upload");
    if (input) input.value = "";
  };

  const PickerComponent = (
    <Box display="flex" flexDirection="row" alignItems="center" gap={1}>
      <TextField
        id="csv-upload"
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileUpload}
        label="Upload CSV or Excel file"
        InputLabelProps={{ shrink: true }}
        sx={{
          height: 40,
          width: 300,
          "& input[type=file]": {
            cursor: "pointer",
            padding: "10px",
          },
          "& .MuiOutlinedInput-root": {
            outline: "none",
            border: "1px dotted grey",
            borderRadius: 1,
            backgroundColor: BACKGROUND_COLORS.offWhite,
          },
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={handleDownload} size="small">
                <DownloadIcon />
              </IconButton>
              <IconButton onClick={handleClear} size="small">
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      {error && (
        <Typography color="error" variant="body2">
          {error}
        </Typography>
      )}

      {data.length > 0 && (
        <Typography variant="body2">Parsed {data.length} rows ✅</Typography>
      )}
    </Box>
  );

  return { PickerComponent, data, setData, error, fileName };
}
