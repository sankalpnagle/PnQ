import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Checkbox,
  ListItem,
  List,
} from "@mui/material";
import { FixedSizeList as VirtualList } from "react-window";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import toast from "react-hot-toast";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import ActionHeader from "./ActionHeader";
import AnimatedText from "../../@core/AnimatedText";

const ClientPriority = () => {
  const { data, loading } = useFetchMongoData("/common/clientList");
  const clientArray = useMemo(() => {
    return data?.responseData?.data || [];
  }, [data]);

  const [availableClients, setAvailableClients] = useState([]);
  const [droppedClients, setDroppedClients] = useState([]);
  const [selectedClients, setSelectedClients] = useState([]);
  const [selectedDroppingClients, setSelectedDroppedClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const listHeight = 300;

  useEffect(() => {
    const savedClients =
      JSON.parse(localStorage.getItem("priority-clients")) || [];

    // Filter out clients that are already dropped
    const filteredAvailableClients = clientArray.filter(
      (client) =>
        !savedClients.some(
          (droppedClient) => droppedClient.clientId === client.clientId
        )
    );

    setDroppedClients(savedClients);
    setAvailableClients(filteredAvailableClients);
  }, [clientArray]);

  const handleSelect = (clientId) => {
    if (selectedClients.length + droppedClients.length >= 10) {
      toast.error("Maximum number of clients reached");
      return;
    }
    setSelectedClients((prev) =>
      prev.includes(clientId)
        ? prev.filter((id) => id !== clientId)
        : [...prev, clientId]
    );
  };

  const handleSelectDropping = (clientId) => {
    setSelectedDroppedClients((prev) =>
      prev.includes(clientId)
        ? prev.filter((id) => id !== clientId)
        : [...prev, clientId]
    );
  };

  const handleDrop = () => {
    if (droppedClients.length >= 10) {
      toast.error("You can't drop more than 10 clients");
      return;
    }
    const clientsToMove = availableClients.filter((client) =>
      selectedClients.includes(client.clientId)
    );
    setDroppedClients((prev) => [...prev, ...clientsToMove]);
    setAvailableClients((prev) =>
      prev.filter((client) => !selectedClients.includes(client.clientId))
    );
    setSelectedClients([]);
  };

  const handleReturn = () => {
    if (selectedDroppingClients.length === 0) {
      toast.error("No clients selected to return");
      return;
    }

    const clientsToReturn = droppedClients.filter((client) =>
      selectedDroppingClients.includes(client.clientId)
    );

    setAvailableClients((prev) => [...prev, ...clientsToReturn]);
    setDroppedClients((prev) =>
      prev.filter(
        (client) => !selectedDroppingClients.includes(client.clientId)
      )
    );
    setSelectedDroppedClients([]);
  };

  const handlePriorityChange = (clientId, priority) => {
    setDroppedClients((prev) =>
      prev.map((client) =>
        client.clientId === clientId
          ? { ...client, priority: parseInt(priority, 10) || 0 }
          : client
      )
    );
  };

  // Search filter function
  const filteredClients = availableClients.filter((client) =>
    client.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const Row = useCallback(
    ({ index, style }) => {
      const client = filteredClients[index];
      return (
        <Box
          key={client.clientId}
          style={style}
          sx={{ color: "text.primary", display: "flex", alignItems: "center" }}
        >
          <Checkbox
            checked={selectedClients.includes(client.clientId)}
            onChange={() => handleSelect(client.clientId)}
          />
          <Typography noWrap>{client.clientName}</Typography>
        </Box>
      );
    },
    [filteredClients, selectedClients] // dependencies
  );
  const handleSaveClients = () => {
    localStorage.setItem("priority-clients", JSON.stringify(droppedClients));
    toast.success("Operation done");
  };

  const handleClear = () => {
    setDroppedClients([]);
    localStorage.setItem("priority-clients", JSON.stringify([]));
    toast.success("Operation done");
  };

  return (
    <>
      {loading && <LinearIndeterminate />}
      <ActionHeader
        clearTooltip="Clear all selected clients"
        onClear={handleClear}
        saveTooltip="Save my priority clients"
        onCheck={handleSaveClients}
      />
      <AnimatedText sentence="Items with the same priority value will be prioritized alphabetically. You can select a priority value from 0 to 9." />
      <Box sx={{ padding: 2, display: "flex", alignItems: "center", gap: 1 }}>
        {/* Available Clients List with Search */}
        <Box>
          <Typography variant="body-2" sx={{ color: "text.primary" }}>
            Clients
          </Typography>
          <TextField
            label="Search Clients"
            variant="outlined"
            size="small"
            fullWidth
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ marginBottom: 2 }}
          />
          <Box
            sx={{
              height: "50vh",
              padding: 2,
              borderRadius: 1,
              border: "1px solid var(--border)",
              p: 0.5,
              width: 500,
            }}
          >
            {/* react-window List */}
            <VirtualList
              height={listHeight}
              itemCount={filteredClients.length}
              itemSize={50}
              width={500}
            >
              {Row}
            </VirtualList>
          </Box>
        </Box>

        <Box
          display={"flex"}
          flexDirection={"column"}
          justifyContent="center"
          alignItems="center"
          gap={1}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={handleDrop}
            disabled={selectedClients.length === 0}
          >
            <KeyboardArrowRightIcon />
          </Button>
          <Button
            size="small"
            variant="outlined"
            disabled={selectedDroppingClients.length === 0}
            onClick={handleReturn}
          >
            <KeyboardArrowLeftIcon />
          </Button>
        </Box>

        {/* Dropped Clients List */}
        <Box>
          <Typography variant="body-2" color={"text.primary"}>
            Priority Clients
          </Typography>
          <Box
            sx={{
              height: "50vh",
              borderRadius: 1,
              overflowY: "scroll",
              border: "1px solid var(--border)",
              p: 0.5,
              width: 500,
              mt: 7,
            }}
          >
            <List>
              {droppedClients.length ? (
                droppedClients.map((client) => (
                  <ListItem
                    key={client.clientId}
                    sx={{
                      whiteSpace: "nowrap",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      color: "text.primary",
                    }}
                  >
                    <Checkbox
                      checked={selectedDroppingClients.includes(
                        client.clientId
                      )}
                      onChange={() => handleSelectDropping(client.clientId)}
                    />
                    <Typography
                      sx={{
                        width: 200,
                        textOverflow: "ellipsis",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {client.clientName}
                    </Typography>

                    <TextField
                      sx={{
                        width: 100,
                        "& input": { textAlign: "center" },
                      }}
                      size="small"
                      label="Priority"
                      type="number"
                      variant="outlined"
                      value={client.priority || 0}
                      onChange={(e) =>
                        handlePriorityChange(client.clientId, e.target.value)
                      }
                    />
                  </ListItem>
                ))
              ) : (
                <ListItem sx={{ color: "text.primary" }}>No Items</ListItem>
              )}
            </List>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default ClientPriority;
