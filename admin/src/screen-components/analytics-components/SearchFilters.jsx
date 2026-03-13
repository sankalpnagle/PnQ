import PropTypes from "prop-types";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import CustomTextField from "../../@core/CutsomTextField";
import { Search } from "@mui/icons-material";
import useStore from "../../store/store";
import { useEffect } from "react";

const Dates = ({ fromDate, setFromDate, toDate, setToDate }) => {
  return (
    <>
      <TextField
        type="datetime-local"
        size="small"
        label="Start Date"
        InputLabelProps={{ style: { fontSize: "0.9em" } }}
        InputProps={{ style: { fontSize: "0.9em" } }}
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
      />
      <TextField
        type="datetime-local"
        size="small"
        label="End Date"
        InputLabelProps={{ style: { fontSize: "0.9em" } }}
        InputProps={{ style: { fontSize: "0.9em" } }}
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
      />
    </>
  );
};

const SearchFilters = (props) => {
  const {
    value,
    selectedClients,
    setSelectedClients,
    selectedUsers,
    setSelectedUsers,
    selectedHeaders,
    setSelectedHeaders,
    selectedPrintAndOnline,
    setSelectedPrintAndOnline,
    withCompetition,
    setWithCompetition,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    threshHold,
    setThreshHold,
    gridDataLoading,
    handleFetchRecords,
  } = props;
  // * data hooks
  const { fetchClientData, clientData, fetchUsersData, usersData } = useStore();

  useEffect(() => {
    fetchClientData;
  }, [fetchClientData]);
  useEffect(() => {
    fetchUsersData;
  }, [fetchUsersData]);

  const renderClientSelect = () => (
    <>
      <Box sx={{ width: 180 }}>
        <CustomMultiSelect
          title="Users"
          options={usersData || []}
          selectedItems={selectedUsers}
          setSelectedItems={setSelectedUsers}
          keyId="_id"
          keyName="userName"
          dropdownWidth={200}
          dropdownToggleWidth={200}
          height={35}
        />
      </Box>
      <Box sx={{ width: 180 }}>
        <CustomMultiSelect
          title="QC"
          dropdownWidth={180}
          dropdownToggleWidth={180}
          options={[
            { id: "qc1", name: "QC1" },
            { id: "qc2", name: "QC2" },
          ]}
          keyId="id"
          keyName="name"
          selectedItems={selectedHeaders}
          setSelectedItems={setSelectedHeaders}
          height={35}
        />
      </Box>

      <CustomTextField
        value={threshHold}
        setValue={setThreshHold}
        width={120}
        type={"number"}
        placeholder={"threshold"}
        isMediumSize
      />
    </>
  );

  return (
    <Box
      component={Paper}
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1,
        mt: 1,
      }}
    >
      {!value ? (
        <>
          <Box width={200}>
            <CustomMultiSelect
              title="Clients"
              options={clientData || []}
              selectedItems={selectedClients}
              setSelectedItems={setSelectedClients}
              keyId="clientId"
              keyName="clientName"
              dropdownWidth={250}
              dropdownToggleWidth={200}
              height={35}
            />
          </Box>
          <Box width={200}>
            <CustomMultiSelect
              title="Users"
              options={usersData || []}
              selectedItems={selectedUsers}
              setSelectedItems={setSelectedUsers}
              keyId="_id"
              keyName="userName"
              dropdownWidth={200}
              dropdownToggleWidth={200}
              height={35}
            />
          </Box>
          <Box sx={{ width: 120 }}>
            <CustomMultiSelect
              title="QC"
              dropdownWidth={180}
              dropdownToggleWidth={180}
              options={[
                { id: "qc1", name: "QC1" },
                { id: "qc2", name: "QC2" },
              ]}
              keyId="id"
              keyName="name"
              selectedItems={selectedHeaders}
              setSelectedItems={setSelectedHeaders}
              height={35}
            />
          </Box>
          <Box sx={{ width: 150 }}>
            <CustomMultiSelect
              title="Media"
              options={[
                { id: "print", name: "Print" },
                { id: "online", name: "Online" },
              ]}
              selectedItems={selectedPrintAndOnline}
              setSelectedItems={setSelectedPrintAndOnline}
              keyId="id"
              keyName="name"
              dropdownWidth={180}
              dropdownToggleWidth={150}
              height={35}
            />
          </Box>
          <div>
            <FormControl>
              <FormControlLabel
                label={
                  <Typography variant="h6" fontSize={"0.9em"}>
                    Competition
                  </Typography>
                }
                control={
                  <Checkbox
                    checked={withCompetition}
                    onChange={() => setWithCompetition((prev) => !prev)}
                  />
                }
              />
            </FormControl>
          </div>
          <Dates
            fromDate={fromDate}
            setFromDate={setFromDate}
            toDate={toDate}
            setToDate={setToDate}
          />
        </>
      ) : (
        <>
          {value === 1 && (
            <Typography component={"div"}>
              <CustomMultiSelect
                title="Users"
                options={usersData || []}
                selectedItems={selectedUsers}
                setSelectedItems={setSelectedUsers}
                keyId="_id"
                keyName="userName"
                dropdownWidth={200}
                dropdownToggleWidth={200}
                height={35}
              />
            </Typography>
          )}
          {value === 2 && renderClientSelect()}
          <Dates
            fromDate={fromDate}
            setFromDate={setFromDate}
            toDate={toDate}
            setToDate={setToDate}
          />
        </>
      )}

      <Button
        size="small"
        variant={gridDataLoading ? "outlined" : "contained"}
        onClick={handleFetchRecords}
        startIcon={
          gridDataLoading ? <CircularProgress size={"1em"} /> : <Search />
        }
        disabled={gridDataLoading}
      >
        Search
      </Button>
    </Box>
  );
};

SearchFilters.propTypes = {
  value: PropTypes.bool,
  selectedClients: PropTypes.array.isRequired,
  setSelectedClients: PropTypes.func.isRequired,
  selectedUsers: PropTypes.array.isRequired,
  setSelectedUsers: PropTypes.func.isRequired,
  selectedHeaders: PropTypes.array.isRequired,
  setSelectedHeaders: PropTypes.func.isRequired,
  selectedPrintAndOnline: PropTypes.array.isRequired,
  setSelectedPrintAndOnline: PropTypes.func.isRequired,
  withCompetition: PropTypes.bool.isRequired,
  setWithCompetition: PropTypes.func.isRequired,
  fromDate: PropTypes.string.isRequired,
  setFromDate: PropTypes.func.isRequired,
  toDate: PropTypes.string.isRequired,
  setToDate: PropTypes.func.isRequired,
  threshHold: PropTypes.any.isRequired,
  setThreshHold: PropTypes.func.isRequired,
  gridDataLoading: PropTypes.bool.isRequired,
  handleFetchRecords: PropTypes.func.isRequired,
};

export default SearchFilters;
