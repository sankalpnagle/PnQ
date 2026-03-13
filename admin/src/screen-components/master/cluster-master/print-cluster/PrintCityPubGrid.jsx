/* eslint-disable react-hooks/exhaustive-deps */
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import useDropdowns from "../../../../hooks/useDropdowns";
import BaseDataGrid from "../../../../@core/MUI-Core/BaseDataGrid";
import { useEffect, useState } from "react";
import BaseToolbar from "../../../../@core/MUI-Core/BaseToolBar";
import BaseChip from "../../../../@core/MUI-Core/BaseChip";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PropTypes from "prop-types";
import PrintPublicationModal from "./PrintPublicationModal";
import { getSelectedPublications } from "./getSelectedPublications";
import { top10Cities } from "../../../../constants/dataArray";

const PrintCityPubGrid = ({
  clusterData = [],
  initialData,
  handleAddPrintClusters,
}) => {
  const { cityArray = [] } = useDropdowns();

  // Generate initial rows with random tags
  const [rows, setRows] = useState([]);
  const [openPrintPublicationModal, setOpenPrintPublicationModal] =
    useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  let extractedCities = clusterData[0]?.cities || [];

  useEffect(() => {
    const selectedCityIds = extractedCities.map((c) => c.cityId);

    // Build rows
    const updatedRows = cityArray.map((city) => ({
      id: city.cityId,
      cityName: city.cityName,
      cityId: city.cityId,
      selectedPublicationGroups: getSelectedPublications(
        extractedCities,
        city.cityId,
        false
      ),
      selectedPubGroupId: "",
      isCitySelected: selectedCityIds.includes(city.cityId),
    }));

    // Split into groups
    const selectedRows = updatedRows.filter((row) => row.isCitySelected);

    const topCityRows = updatedRows.filter(
      (row) =>
        !row.isCitySelected && // exclude selected
        top10Cities.includes(row.cityName) // only top 10 list
    );

    const otherRows = updatedRows.filter(
      (row) => !row.isCitySelected && !top10Cities.includes(row.cityName) // exclude top 10
    );

    // Combine: selected → top10 → others
    setRows([...selectedRows, ...topCityRows, ...otherRows]);
  }, [cityArray, clusterData, extractedCities]);

  const handleRowClick = (row) => {
    setSelectedRow(row);
    setOpenPrintPublicationModal(true);
  };

  const handleClose = () => {
    setSelectedRow(null);
    setOpenPrintPublicationModal(false);
  };

  // is restricted
  const isEditRestricted =
    initialData?.fromWhere === "Add" && !initialData?.clusterName;

  const columns = [
    {
      field: "edit",
      headerName: "Edit",
      renderCell: (params) => (
        <Tooltip
          title={
            isEditRestricted
              ? "Please Enter ClusterName First to Enable it."
              : ""
          }
        >
          {/* span wrapper so tooltip can still listen to events */}
          <span>
            <IconButton
              onClick={() => handleRowClick(params.row)}
              color="primary"
              disabled={isEditRestricted}
            >
              <EditNoteIcon />
            </IconButton>
          </span>
        </Tooltip>
      ),
      width: 50,
    },
    { field: "cityId", headerName: "Id", width: 50 },
    {
      field: "cityName",
      headerName: "City",
      width: 150,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{ fontWeight: params.row.isCitySelected ? "bolder" : "" }}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "isCitySelected",
      headerName: "Selected",
      width: 100,
      renderCell: (params) => (
        <BaseChip
          label={params.value ? "Yes" : "No"}
          color={params.value ? "primary" : "error"}
          variant="outlined"
        />
      ),
    },
    {
      field: "selectedPublicationGroups",
      headerName: "Selected Publication Groups",
      renderCell: (params) => (
        <Box sx={{ display: "flex", flexWrap: "wrap" }}>
          <Typography variant="body2">{params.value?.join(", ")}</Typography>
        </Box>
      ),
      width: 700,
    },
  ];

  return (
    <>
      <Box height={"70vh"} width={"100%"}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          slots={{ toolbar: BaseToolbar }}
        />
      </Box>
      <PrintPublicationModal
        open={openPrintPublicationModal}
        onClose={handleClose}
        selectedRow={selectedRow}
        clusterData={extractedCities}
        initialData={initialData}
        handleAddPrintClusters={handleAddPrintClusters}
      />
    </>
  );
};

PrintCityPubGrid.propTypes = {
  clusterData: PropTypes.array.isRequired,
  initialData: PropTypes.object.isRequired,
  handleAddPrintClusters: PropTypes.func.isRequired,
};

export default PrintCityPubGrid;
