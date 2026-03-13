import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { Virtuoso } from "react-virtuoso";
import { TextField, Switch, Box, Typography } from "@mui/material";
import LinearIndeterminate from "../../../../@core/LinearProgressBar";
import useStore from "../../../../store/store";

const AddClients = ({
  // row,
  // modifiedClients,
  setModifiedClients,
  initialState,
  open,
  clientId,
}) => {
  const { clientData, clientLoading, fetchClientData } = useStore();

  const activeClientPermissions = initialState?.clientPermissions || [];

  const initialClients = clientData.map((client) => {
    const permission = activeClientPermissions[0]?.find(
      (permission) => permission.clientId === client.clientId
    );

    return {
      id: client.clientId,
      clientName: client.clientName,
      sortOrder: permission?.sortOrder || 0,
      active: permission?.isActive === "Y",
    };
  });

  const [clients, setClients] = useState(initialClients);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchClientData();
  }, [fetchClientData]);

  useEffect(() => {
    if (open && clientData.length > 0) {
      const activeClientPermissions = initialState?.clientPermissions || [];

      const updatedClients = clientData.map((client) => {
        const permission = activeClientPermissions[0]?.find(
          (permission) => permission.clientId === client.clientId
        );

        return {
          id: client.clientId,
          clientName: client.clientName,
          sortOrder: permission?.sortOrder || 0,
          active: permission?.isActive === "Y",
        };
      });

      // Sort active clients on top
      const sortedClients = updatedClients.sort((a, b) => b.active - a.active);
      setClients(sortedClients);

      // New logic: Default search if current client is not active
      if (clientId) {
        const isCurrentActive = activeClientPermissions[0]?.some(
          (p) => p.clientId === clientId && p.isActive === "Y"
        );
        if (!isCurrentActive) {
          const currentClientName = clientData.find(
            (c) => c.clientId === clientId
          )?.clientName;
          if (currentClientName) {
            setSearchTerm(currentClientName);
          }
        }
      }
    }
  }, [clientData, initialState, open, clientId]);

  // Function to track changes
  const handleClientChange = (id, field, value) => {
    setClients((prevClients) =>
      prevClients.map((client) =>
        client.id === id ? { ...client, [field]: value } : client
      )
    );

    setModifiedClients((prevModified) => {
      const existingClient = prevModified.find((client) => client.id === id);

      if (existingClient) {
        return prevModified.map((client) =>
          client.id === id ? { ...client, [field]: value } : client
        );
      } else {
        const originalClient = clients.find((client) => client.id === id);
        return [...prevModified, { ...originalClient, [field]: value }];
      }
    });
  };

  // Filter clients based on search term
  const filteredClients = clients.filter((client) =>
    client.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ width: "100%", height: "400px" }}>
      <TextField
        fullWidth
        type="text"
        label="Search for clients..."
        size="small"
        margin="dense"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {clientLoading && <LinearIndeterminate />}
      <Virtuoso
        data={filteredClients}
        itemContent={(index, client) => (
          <Box
            key={client.id}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "5px",
              height: "40px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            {/* Client Name */}
            <Box sx={{ width: "60%", textOverflow: "ellipsis" }}>
              <Typography variant="body2">{client.clientName}</Typography>
            </Box>

            {/* Sort Order Input */}
            <Box sx={{ width: "30%" }}>
              <TextField
                type="number"
                fullWidth
                size="small"
                variant="outlined"
                value={client.sortOrder}
                onChange={(e) =>
                  handleClientChange(client.id, "sortOrder", e.target.value)
                }
                inputProps={{ style: { padding: "6px 8px" } }}
              />
            </Box>

            {/* Active Switch */}
            <Box sx={{ width: "30%" }}>
              <Switch
                size="small"
                checked={client.active}
                onChange={(e) =>
                  handleClientChange(client.id, "active", e.target.checked)
                }
              />
            </Box>
          </Box>
        )}
        style={{ height: "100%" }}
      />
    </Box>
  );
};

AddClients.propTypes = {
  row: PropTypes.object.isRequired,
  setModifiedClients: PropTypes.func.isRequired,
  initialState: PropTypes.object.isRequired,
  open: PropTypes.bool,
  clientId: PropTypes.string,
};
export default AddClients;
