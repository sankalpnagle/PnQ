import { Fragment, useState, useMemo } from "react";
import {
  Box,
  IconButton,
  Button,
  Paper,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import AddEditModal from "./AddEditModal";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import CustomTextField from "../../../@core/CutsomTextField";
import { useApiQuery } from "../../../hooks/useApiQuery";
import { fetchAllCities, deleteCity } from "../../../api/masters/cityMaster";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { snack } from "../../../@core/providers/SnackProvider";

const CityGrid = () => {
  const [open, setOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [isActive, setIsActive] = useState("");
  const [searchParams, setSearchParams] = useState({
    searchText: "",
    isActive: "",
  });

  const handleOpen = (cityData = null) => {
    setSelectedCity(cityData);
    setOpen(true);
  };

  const handleClose = () => {
    setSelectedCity(null);
    setOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({
      searchText: searchText || "",
      isActive: isActive || "",
    });
  };

  // Fetch all cities
  const {
    data: citiesData = [],
    isLoading,
    refetch,
  } = useApiQuery({
    key: ["allCities", searchParams],
    apiFn: fetchAllCities,
    params: {
      ...(searchParams.searchText && { searchText: searchParams.searchText }),
      ...(searchParams.isActive && { isActive: searchParams.isActive }),
    },
  });

  // Delete city mutation
  const { mutate: handleDelete } = useApiMutation({
    apiFn: deleteCity,
    onSuccess: () => {
      snack.success("City deleted successfully");
      refetch();
    },
    onError: () => {
      snack.error("Failed to delete city");
    },
  });

  const onDelete = (cityId) => {
    if (window.confirm("Are you sure you want to delete this city?")) {
      handleDelete(cityId);
    }
  };

  const rows = useMemo(() => {
    // Handle if citiesData is an object with result array
    const dataArray = Array.isArray(citiesData)
      ? citiesData
      : citiesData?.result || [];

    const mappedRows = dataArray.map((item, index) => ({
      id: item.cityInfo?.cityId || index,
      cityId: item.cityInfo?.cityId,
      cityName: item.cityInfo?.cityName,
      stateName: item.stateInfo?.stateName,
      stateId: item.stateInfo?.stateId,
      countryName: item.cityInfo?.countryName,
      countryId: item.cityInfo?.countryID,
      active: item.cityInfo?.isActive === "Y",
      sortOrder: item.cityInfo?.sortOrder,
    }));

    // Sort: Indian cities on top, then others
    return mappedRows.sort((a, b) => {
      const isAIndian = a.countryName?.toLowerCase() === "india";
      const isBIndian = b.countryName?.toLowerCase() === "india";

      if (isAIndian && !isBIndian) return -1;
      if (!isAIndian && isBIndian) return 1;

      // If both are Indian or both are not Indian, sort by sortOrder then cityName
      if (a.sortOrder !== b.sortOrder) {
        return (a.sortOrder || 9999) - (b.sortOrder || 9999);
      }
      return (a.cityName || "").localeCompare(b.cityName || "");
    });
  }, [citiesData]);

  const columns = [
    {
      field: "edit",
      headerName: "Edit",
      renderCell: (params) => (
        <IconButton color="primary" onClick={() => handleOpen(params.row)}>
          <EditNoteIcon />
        </IconButton>
      ),
      width: 70,
      sortable: false,
      disableColumnMenu: true,
    },
    {
      field: "delete",
      headerName: "Delete",
      renderCell: (params) => (
        <IconButton color="error" onClick={() => onDelete(params.row.cityId)}>
          <DeleteIcon />
        </IconButton>
      ),
      width: 70,
      sortable: false,
      disableColumnMenu: true,
    },
    {
      field: "active",
      headerName: "Active",
      renderCell: (params) => (
        <Box
          sx={{
            color: params.row.active ? "green" : "orange",
            fontWeight: "bold",
          }}
        >
          {params.row.active ? "Yes" : "No"}
        </Box>
      ),
      width: 100,
    },
    { field: "cityName", headerName: "City Name", width: 150, flex: 1 },
    { field: "stateName", headerName: "State Name", width: 150, flex: 1 },
    { field: "countryName", headerName: "Country Name", width: 150, flex: 1 },
  ];

  return (
    <Fragment>
      <Paper variant="outlined" sx={{ p: 1.5, mb: 1 }}>
        <Box
          component="form"
          onSubmit={handleSearch}
          display="flex"
          alignItems="center"
          gap={1}
          flexWrap="wrap"
        >
          <CustomTextField
            width={200}
            placeholder="Search Text"
            type="text"
            value={searchText}
            setValue={setSearchText}
            isMediumSize
          />

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel id="active-label">Status</InputLabel>
            <Select
              labelId="active-label"
              value={isActive}
              label="Status"
              onChange={(e) => setIsActive(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Y">Active</MenuItem>
              <MenuItem value="N">Inactive</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="outlined"
            size="small"
            type="submit"
            startIcon={<SearchIcon />}
          >
            Search
          </Button>

          <Button
            variant="outlined"
            size="small"
            onClick={() => handleOpen()}
            startIcon={<AddIcon />}
          >
            Add City
          </Button>
        </Box>
      </Paper>

      <Divider sx={{ my: 1 }} />

      <Box sx={{ height: "80vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          loading={isLoading}
          checkboxSelection
          density="compact"
          exportFilename={`city-master`}
          slots={{
            toolbar: BaseToolbar,
          }}
        />
      </Box>
      <AddEditModal
        open={open}
        handleClose={handleClose}
        selectedCity={selectedCity}
        refetch={refetch}
      />
    </Fragment>
  );
};

export default CityGrid;
