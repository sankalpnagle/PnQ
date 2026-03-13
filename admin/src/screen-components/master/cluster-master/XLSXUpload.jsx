import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import * as XLSX from "xlsx";
import { GridClearIcon } from "@mui/x-data-grid";
import { useRef } from "react";
import PropTypes from "prop-types";
import { GridView } from "@mui/icons-material";
import useDropdowns from "../../../hooks/useDropdowns";
import PrintClusterTablePopover from "./print-cluster/PrintClusterTable";

const XLSXUpload = ({
  clusterType,
  setSelectedPublications,
  printClusterData = [],
  setPrintClusterData,
}) => {
  const fileInputRef = useRef();
  const { pubGroupArray = [], cityArray = [] } = useDropdowns();
  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    // setPrintClusterData([]);
    // setSelectedPublications([]);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith(".xlsx")) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const binaryString = evt.target.result;
        const wb = XLSX.read(binaryString, { type: "binary" });

        // Get the first sheet
        const companySheet = wb.Sheets[wb.SheetNames[0]];

        // Convert sheet to JSON
        const companyData = XLSX.utils.sheet_to_json(companySheet, {
          header: 1,
        });

        const headerRow = companyData[0];

        const publicationNameIndex = headerRow.indexOf("Publication Name");
        const publicationIdIndex = headerRow.indexOf("Publication Id");

        // Check if both columns exist
        if (publicationNameIndex === -1 || publicationIdIndex === -1) {
          console.error(
            "Required columns (Publication Name or Publication Id) not found in the Excel file."
          );
          return;
        }

        // Extract data and create JSON
        const publications = companyData
          .slice(1) // Skip the header row
          .map((row) => ({
            publicationName: row[publicationNameIndex],
            publicationId: String(row[publicationIdIndex]),
          }))
          .filter(
            (pub) =>
              pub.publicationName !== undefined &&
              pub.publicationName !== null &&
              pub.publicationName !== "" &&
              pub.publicationId !== undefined &&
              pub.publicationId !== null &&
              pub.publicationId !== ""
          ); // Filter out rows with empty values

        setSelectedPublications(publications || []);
      };
      reader.readAsBinaryString(file);
    } else {
      console.error(
        "Invalid file format. Please upload an Excel (.xlsx) file."
      );
    }
  };

  const handleFileUploadPrint = (e) => {
    const file = e.target.files[0];
    if (file && file.name.endsWith(".xlsx")) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const binaryString = evt.target.result;
        const wb = XLSX.read(binaryString, { type: "binary" });

        const sheet1 = wb.Sheets[wb.SheetNames[0]];
        const sheet1Data = XLSX.utils.sheet_to_json(sheet1, { header: 1 });

        const sheet1HeaderRow = sheet1Data[0];
        const cityIdIndex = sheet1HeaderRow.indexOf("CITYID");
        const pubGroupIdIndex = sheet1HeaderRow.indexOf("PUBGROUPID");

        if (cityIdIndex === -1 || pubGroupIdIndex === -1) {
          console.error("Missing required headers: 'CITYID' or 'PUBGROUPID'");
          return;
        }

        const mappedData = sheet1Data
          .slice(1)
          .filter((row) => row[cityIdIndex] && row[pubGroupIdIndex]) // skip empty rows
          .map((row) => {
            const cityId = String(row[cityIdIndex]).trim();
            const pubGroupId = String(row[pubGroupIdIndex]).trim();

            const city = cityArray.find((c) => String(c.cityId) === cityId);
            const publication = pubGroupArray.find(
              (p) => String(p.pubGroupId) === pubGroupId
            );

            return {
              cityId,
              cityName: city?.cityName || "",
              publicationGroups: [
                {
                  pubGroupId,
                  name: publication?.pubGroupName || "",
                },
              ],
            };
          });

        // Merge publicationGroups by cityId
        const merged = {};

        for (const row of mappedData) {
          if (!merged[row.cityId]) {
            merged[row.cityId] = {
              cityId: row.cityId,
              cityName: row.cityName,
              publicationGroups: [],
            };
          }
          merged[row.cityId].publicationGroups.push(...row.publicationGroups);
        }

        const finalData = Object.values(merged);
        setPrintClusterData(finalData);
      };
      reader.readAsBinaryString(file);
    } else {
      console.error(
        "Invalid file format. Please upload an Excel (.xlsx) file."
      );
    }
  };

  return (
    <TextField
      fullWidth
      size="small"
      type="file"
      label="XLSX"
      accept=".xlsx,.xls"
      InputLabelProps={{ shrink: "true" }}
      onChange={
        clusterType === "online" ? handleFileUpload : handleFileUploadPrint
      }
      inputRef={fileInputRef}
      InputProps={{
        endAdornment: (
          <>
            <InputAdornment position="end">
              <Tooltip title="Clear File" placement="top">
                <IconButton
                  onClick={handleClearFile}
                  sx={{ padding: 0 }}
                  color="error"
                >
                  <GridClearIcon />
                </IconButton>
              </Tooltip>
            </InputAdornment>

            <InputAdornment position="end">
              <Tooltip title="Download Samplebook" placement="top">
                <IconButton
                  component="a"
                  href={
                    clusterType === "online"
                      ? "/addPublicationsForCluster.xlsx"
                      : "/addDataForPrintCluster.xlsx"
                  }
                  download={
                    clusterType === "online"
                      ? "addPublicationsForCluster.xlsx"
                      : "addDataForPrintCluster.xlsx"
                  }
                  sx={{ padding: 0 }}
                  color="primary"
                >
                  <DownloadIcon />
                </IconButton>
              </Tooltip>
            </InputAdornment>
            {printClusterData.length > 0 && (
              <PrintClusterTablePopover printClusterData={printClusterData} />
            )}
          </>
        ),
      }}
    />
  );
};

XLSXUpload.propTypes = {
  setSelectedPublications: PropTypes.func.isRequired,
  clusterType: PropTypes.string.isRequired,
  printClusterData: PropTypes.array,
  setPrintClusterData: PropTypes.func,
};
export default XLSXUpload;
