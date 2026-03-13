import {
  Box,
  MenuItem,
  Select,
  Typography,
  Paper,
  IconButton,
} from "@mui/material";
import { useContext, useMemo, useState, useEffect } from "react";
import { ResearchContext } from "../../context/ContextProvider";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Save } from "@mui/icons-material";
import { BACKGROUND_COLORS, BORDER_COLORS } from "../../constants/colors";

const MasterSettings = () => {
  const { screenPermissions } = useContext(ResearchContext);

  const [selectedMaster, setSelectedMaster] = useState("");
  const [masterPriority, setMasterPriority] = useState([]);

  // ✅ Filter masters (exclude "Master" and "ClientMaster")
  const filteredPermissions = useMemo(() => {
    return Object.keys(screenPermissions || {}).filter(
      (key) =>
        key.toLowerCase().includes("master") &&
        screenPermissions[key] &&
        !["Master", "ClientMaster"].includes(key)
    );
  }, [screenPermissions]);

  // ✅ Load from localStorage
  useEffect(() => {
    const savedDefault = localStorage.getItem("defaultMaster");
    const savedPriority = localStorage.getItem("masterPriority");
    if (savedDefault) setSelectedMaster(savedDefault);
    if (savedPriority) setMasterPriority(JSON.parse(savedPriority));
    else setMasterPriority(filteredPermissions);
  }, [filteredPermissions]);

  // ✅ Save to localStorage when things change
  useEffect(() => {
    if (selectedMaster) localStorage.setItem("defaultMaster", selectedMaster);
  }, [selectedMaster]);

  useEffect(() => {
    if (masterPriority.length)
      localStorage.setItem("masterPriority", JSON.stringify(masterPriority));
  }, [masterPriority]);

  // ✅ Handle Default Master Change
  const handleChange = (e) => {
    setSelectedMaster(e.target.value);
  };

  // ✅ Handle Drag and Drop
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(masterPriority);
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    setMasterPriority(items);
  };

  return (
    <Box sx={{ p: 2 }}>
      {/* Default Master */}
      <Typography variant="h6" sx={{ mb: 1 }}>
        Default Master
      </Typography>
      <Select
        size="small"
        sx={{ width: 250, mb: 3 }}
        value={selectedMaster}
        onChange={handleChange}
        displayEmpty
      >
        <MenuItem value="">
          <em>Choose Default Master</em>
        </MenuItem>
        {filteredPermissions.map((option) => (
          <MenuItem value={option} key={option}>
            {option}
          </MenuItem>
        ))}
      </Select>

      {/* Priority Settings */}
      <Typography variant="h6" sx={{ mb: 1 }}>
        Master Priority
      </Typography>
      <Paper sx={{ p: 2, bgcolor: BACKGROUND_COLORS.offWhite }}>
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="masters">
            {(provided) => (
              <Box
                ref={provided.innerRef}
                {...provided.droppableProps}
                sx={{ display: "flex", flexDirection: "column", gap: 1 }}
              >
                {masterPriority.map((master, index) => (
                  <Draggable key={master} draggableId={master} index={index}>
                    {(provided) => (
                      <Paper
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        sx={{
                          p: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          bgcolor: BACKGROUND_COLORS.white,
                          border: `1px solid ${BORDER_COLORS.medium}`,
                          borderRadius: 1,
                          boxShadow: 1,
                        }}
                      >
                        <Typography>{master}</Typography>
                        <IconButton size="small">
                          <Save fontSize="small" />
                        </IconButton>
                      </Paper>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Box>
            )}
          </Droppable>
        </DragDropContext>
      </Paper>
    </Box>
  );
};

export default MasterSettings;
