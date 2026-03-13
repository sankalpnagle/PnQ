import { FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import PropTypes from "prop-types";

// SelectBox component to handle client selection
const SelectBox = ({
  clientDetails,
  setClientDetails,
  clientLoading,
  clientData,
}) => {
  const priorityClientIds = ["AMZIN", "AMAZONLEAD", "AMAZONDEV", "REDEM"];

  const sortedClientData = [
    // Priority clients first
    ...clientData.filter((client) =>
      priorityClientIds.includes(client.clientId)
    ),
    // Then others
    ...clientData.filter(
      (client) => !priorityClientIds.includes(client.clientId)
    ),
  ];

  const handleClientChange = (event) => {
    setClientDetails({
      ...clientDetails,
      ...event.target.value,
    });
  };

  return (
    <FormControl size="small" sx={{ width: 250 }}>
      <InputLabel>Select Client</InputLabel>
      <Select
        value={clientDetails?.clientId ? clientDetails : ""}
        onChange={handleClientChange}
        label="Select Client"
        disabled={clientLoading}
        renderValue={(selected) => selected.clientName || ""}
        MenuProps={{
          PaperProps: {
            style: {
              maxHeight: 250,
              width: 400,
            },
          },
        }}
      >
        {sortedClientData.map((client) => (
          <MenuItem key={client.clientId} value={client} sx={{ fontSize: 14 }}>
            {client.clientName}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

SelectBox.propTypes = {
  clientDetails: PropTypes.shape({
    clientId: PropTypes.string,
    clientName: PropTypes.string,
    startDate: PropTypes.string,
    endDate: PropTypes.string,
  }).isRequired,
  setClientDetails: PropTypes.func.isRequired,
  clientLoading: PropTypes.bool.isRequired,
  clientData: PropTypes.arrayOf(
    PropTypes.shape({
      clientId: PropTypes.string.isRequired,
      clientName: PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default SelectBox;
