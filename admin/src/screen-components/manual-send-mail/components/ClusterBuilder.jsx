import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
  Checkbox,
  Tooltip,
} from "@mui/material";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import BusinessIcon from "@mui/icons-material/Business";
import CategoryIcon from "@mui/icons-material/Category";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import EditClusterDialog from "./EditClusterDialog";
import {
  updateClientWiseMailerCluster,
  createClientWiseMailerCluster,
} from "../../../api/manualSendMail/mailerClusters";
import axiosInstance from "../../../../axiosConfig";
import PropTypes from "prop-types";
import { snack } from "../../../@core/providers/SnackProvider";

const ClusterBuilder = ({ clientId }) => {
  const [divisions, setDivisions] = useState([]);
  const [unassignedSubDivisions, setUnassignedSubDivisions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSubDivisions, setSelectedSubDivisions] = useState([]);
  const [editDialog, setEditDialog] = useState({
    open: false,
    type: null,
    initialData: null,
    divisionIndex: null,
    subIndex: null,
  });
  const [newDivisionName, setNewDivisionName] = useState("");

  // Fetch companies
  useEffect(() => {
    const fetchCompanies = async () => {
      if (!clientId) {
        setUnassignedSubDivisions([]);
        return;
      }
      setLoading(true);
      try {
        const response = await axiosInstance.get(
          `/common/companyList?clientId=${clientId}`
        );
        const companyList = response?.data?.responseData?.data?.result || [];

        // Initialize unassigned subDivisions from companies
        const subDivs = companyList.map((company) => ({
          id: `sub-${company.companyId}`,
          subDivision: company.companyName,
          companyId: company.companyId,
          companyName: company.companyName,
          displayNavigation: false,
        }));
        setUnassignedSubDivisions(subDivs);
      } catch (error) {
        console.error("Failed to fetch companies", error);
        snack.error("Failed to load companies");
        setUnassignedSubDivisions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [clientId]);

  // Fetch existing clusters
  useEffect(() => {
    const fetchClusters = async () => {
      if (!clientId) {
        setDivisions([]);
        return;
      }
      try {
        const response = await axiosInstance.get("/clientWiseMailerCluster", {
          params: { clientId },
        });
        const clusters = response?.data?.responseData?.data || [];
        setDivisions(clusters);

        // Update unassigned subDivisions by removing assigned ones
        const assignedCompanyIds = new Set();
        clusters.forEach((division) => {
          division.subDivisions?.forEach((sub) => {
            assignedCompanyIds.add(sub.companyId);
          });
        });

        setUnassignedSubDivisions((prev) =>
          prev.filter((sub) => !assignedCompanyIds.has(sub.companyId))
        );
      } catch (error) {
        console.error("Failed to fetch clusters", error);
      }
    };

    if (clientId) {
      fetchClusters();
    }
  }, [clientId]);

  const handleCreateDivision = () => {
    if (!newDivisionName.trim()) {
      snack.error("Please enter a division name");
      return;
    }

    const newDivision = {
      // Don't set id for new divisions - backend will generate it
      division: newDivisionName.trim(),
      sortOrder: divisions.length + 1,
      showInNavigation: true,
      showInMailer: true,
      publicationInfo: {
        online: { language: ["en"] },
        print: {
          language: ["en"],
          editionType: ["ND", "BD"],
          pubType: [],
          pubCategory: [],
        },
      },
      subDivisions: [],
    };

    setDivisions([...divisions, newDivision]);
    setNewDivisionName("");
    snack.success("Division created");
  };

  const handleDeleteDivision = (divisionIndex) => {
    const division = divisions[divisionIndex];
    if (division.subDivisions?.length > 0) {
      // Move subDivisions back to unassigned
      setUnassignedSubDivisions([
        ...unassignedSubDivisions,
        ...division.subDivisions,
      ]);
    }
    setDivisions(divisions.filter((_, idx) => idx !== divisionIndex));
    snack.success("Division deleted");
  };

  const handleEditDivision = (divisionIndex) => {
    setEditDialog({
      open: true,
      type: "division",
      initialData: divisions[divisionIndex],
      divisionIndex,
      subIndex: null,
    });
  };

  const handleEditSubDivision = (divisionIndex, subIndex) => {
    const division = divisions[divisionIndex];
    setEditDialog({
      open: true,
      type: "subDivision",
      initialData: division.subDivisions[subIndex],
      divisionIndex,
      subIndex,
    });
  };

  const handleDeleteSubDivision = (divisionIndex, subIndex) => {
    const division = divisions[divisionIndex];
    const subDivision = division.subDivisions[subIndex];
    const updatedDivisions = [...divisions];
    updatedDivisions[divisionIndex] = {
      ...division,
      subDivisions: division.subDivisions.filter((_, idx) => idx !== subIndex),
    };
    setDivisions(updatedDivisions);
    setUnassignedSubDivisions([...unassignedSubDivisions, subDivision]);
    snack.success("Sub-division removed");
  };

  const handleToggleSubDivisionSelection = (subId) => {
    setSelectedSubDivisions((prev) =>
      prev.includes(subId)
        ? prev.filter((id) => id !== subId)
        : [...prev, subId]
    );
  };

  const handleAssignSelectedToDivision = (divisionIndex) => {
    if (selectedSubDivisions.length === 0) {
      snack.error("Please select sub-divisions to assign");
      return;
    }

    const selectedSubs = unassignedSubDivisions.filter((sub) =>
      selectedSubDivisions.includes(sub.id)
    );

    const updatedDivisions = [...divisions];
    updatedDivisions[divisionIndex] = {
      ...updatedDivisions[divisionIndex],
      subDivisions: [
        ...updatedDivisions[divisionIndex].subDivisions,
        ...selectedSubs,
      ],
    };

    setDivisions(updatedDivisions);
    setUnassignedSubDivisions(
      unassignedSubDivisions.filter(
        (sub) => !selectedSubDivisions.includes(sub.id)
      )
    );
    setSelectedSubDivisions([]);
    snack.success(
      `${selectedSubs.length} sub-division(s) assigned to division`
    );
  };

  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    // Moving from unassigned to a division
    if (source.droppableId === "unassigned") {
      const subDivision = unassignedSubDivisions.find(
        (sub) => sub.id === draggableId
      );
      if (!subDivision) return;

      if (destination.droppableId === "unassigned") {
        // Reordering within unassigned
        const items = Array.from(unassignedSubDivisions);
        const [reorderedItem] = items.splice(source.index, 1);
        items.splice(destination.index, 0, reorderedItem);
        setUnassignedSubDivisions(items);
      } else if (destination.droppableId.startsWith("division-")) {
        // Moving to a division
        const divisionIndex = parseInt(destination.droppableId.split("-")[1]);
        const updatedDivisions = [...divisions];
        updatedDivisions[divisionIndex] = {
          ...updatedDivisions[divisionIndex],
          subDivisions: [
            ...updatedDivisions[divisionIndex].subDivisions,
            subDivision,
          ],
        };
        setDivisions(updatedDivisions);
        setUnassignedSubDivisions(
          unassignedSubDivisions.filter((sub) => sub.id !== draggableId)
        );
      }
    }
    // Moving within or between divisions
    else if (source.droppableId.startsWith("division-")) {
      const sourceDivisionIndex = parseInt(source.droppableId.split("-")[1]);
      const subDivision =
        divisions[sourceDivisionIndex].subDivisions[source.index];

      if (destination.droppableId === "unassigned") {
        // Moving back to unassigned
        const updatedDivisions = [...divisions];
        updatedDivisions[sourceDivisionIndex] = {
          ...updatedDivisions[sourceDivisionIndex],
          subDivisions: updatedDivisions[
            sourceDivisionIndex
          ].subDivisions.filter((_, idx) => idx !== source.index),
        };
        setDivisions(updatedDivisions);
        setUnassignedSubDivisions([...unassignedSubDivisions, subDivision]);
      } else {
        // Moving to another division
        const destDivisionIndex = parseInt(
          destination.droppableId.split("-")[1]
        );
        const updatedDivisions = [...divisions];

        if (sourceDivisionIndex === destDivisionIndex) {
          // Reordering within same division
          const items = Array.from(
            updatedDivisions[sourceDivisionIndex].subDivisions
          );
          const [reorderedItem] = items.splice(source.index, 1);
          items.splice(destination.index, 0, reorderedItem);
          updatedDivisions[sourceDivisionIndex] = {
            ...updatedDivisions[sourceDivisionIndex],
            subDivisions: items,
          };
        } else {
          // Moving to different division
          updatedDivisions[sourceDivisionIndex] = {
            ...updatedDivisions[sourceDivisionIndex],
            subDivisions: updatedDivisions[
              sourceDivisionIndex
            ].subDivisions.filter((_, idx) => idx !== source.index),
          };
          updatedDivisions[destDivisionIndex] = {
            ...updatedDivisions[destDivisionIndex],
            subDivisions: [
              ...updatedDivisions[destDivisionIndex].subDivisions,
              subDivision,
            ],
          };
        }
        setDivisions(updatedDivisions);
      }
    }
  };

  const handleSaveDialog = async (updatedFields) => {
    const { type, divisionIndex, subIndex } = editDialog;

    if (type === "division" && divisionIndex !== null) {
      const updatedDivisions = [...divisions];
      updatedDivisions[divisionIndex] = {
        ...updatedDivisions[divisionIndex],
        ...updatedFields,
      };
      setDivisions(updatedDivisions);

      // Save to API
      try {
        await updateClientWiseMailerCluster({
          clientId,
          divisions: [
            {
              id: updatedDivisions[divisionIndex].id,
              ...updatedFields,
            },
          ],
        });
        snack.success("Division updated successfully");
      } catch (error) {
        snack.error("Failed to update division");
        console.error(error);
      }
    } else if (
      type === "subDivision" &&
      divisionIndex !== null &&
      subIndex !== null
    ) {
      const updatedDivisions = [...divisions];
      updatedDivisions[divisionIndex].subDivisions[subIndex] = {
        ...updatedDivisions[divisionIndex].subDivisions[subIndex],
        ...updatedFields,
      };
      setDivisions(updatedDivisions);

      // Save to API
      try {
        const sub = updatedDivisions[divisionIndex].subDivisions[subIndex];
        await updateClientWiseMailerCluster({
          clientId,
          divisions: [
            {
              id: updatedDivisions[divisionIndex].id,
              subDivisions: [
                {
                  id: sub.id,
                  companyId: sub.companyId,
                  companyName: sub.companyName,
                  ...updatedFields,
                },
              ],
            },
          ],
        });
        snack.success("Sub-division updated successfully");
      } catch (error) {
        snack.error("Failed to update sub-division");
        console.error(error);
      }
    }

    setEditDialog({ open: false, type: null, initialData: null });
  };

  const handleSaveAll = async () => {
    if (!clientId) {
      snack.error("Please select a client");
      return;
    }

    if (divisions.length === 0) {
      snack.error("Please create at least one division");
      return;
    }

    try {
      // Format divisions according to MailerClusterDivision structure
      const divisionsToSave = divisions.map((div) => {
        const divisionPayload = {
          division: div.division || null,
          displayDivisionName: div.displayDivisionName || null,
          sortOrder: div.sortOrder || null,
          showInNavigation: div.showInNavigation ?? null,
          showInMailer: div.showInMailer ?? null,
          publicationInfo: div.publicationInfo || null,
          subDivisions: div.subDivisions.map((sub) => {
            const subPayload = {
              companyId: sub.companyId,
              companyName: sub.companyName,
              subDivision: sub.subDivision || sub.companyName,
              description: sub.description || null,
              keywords: sub.keywords || null,
              examples: sub.examples || null,
              displayNavigation: sub.displayNavigation ?? null,
            };

            // Only include id if it's a valid integer
            if (sub.id && typeof sub.id === "number") {
              subPayload.id = sub.id;
            } else if (sub.id && !isNaN(parseInt(sub.id))) {
              subPayload.id = parseInt(sub.id);
            }

            return subPayload;
          }),
        };

        // Only include id if it's a valid integer (for existing divisions)
        if (div.id && typeof div.id === "number") {
          divisionPayload.id = div.id;
        } else if (
          div.id &&
          !isNaN(parseInt(div.id)) &&
          !div.id.toString().startsWith("div-")
        ) {
          // Convert string id to integer if it's a valid number and not a temporary id
          divisionPayload.id = parseInt(div.id);
        }

        return divisionPayload;
      });

      // Create payload according to CreateMailerClusterRequest structure
      const payload = {
        clientId: clientId,
        divisions: divisionsToSave,
        dataClientId: clientId,
        topNews: null,
        mailer: true,
        confirmDivision: null,
        classificationMethod: "without-ai",
        clusterId: clientId,
        clusterHours: 24,
      };

      await createClientWiseMailerCluster(payload);
      snack.success("All clusters created successfully");
    } catch (error) {
      snack.error(
        error?.response?.data?.message || "Failed to create clusters"
      );
      console.error("Error creating clusters:", error);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Grid container spacing={3}>
        {/* Left Panel - Unassigned SubDivisions */}
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 2,
              height: "calc(100vh - 200px)",
              display: "flex",
              flexDirection: "column",
              borderRadius: 2,
              boxShadow: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <CategoryIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Available Sub-Divisions
              </Typography>
              {selectedSubDivisions.length > 0 && (
                <Chip
                  label={`${selectedSubDivisions.length} selected`}
                  size="small"
                  color="primary"
                />
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Drag and drop or select multiple to assign to divisions
            </Typography>
            <Droppable droppableId="unassigned">
              {(provided, snapshot) => (
                <Box
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  sx={{
                    flex: 1,
                    overflowY: "auto",
                    p: 1,
                    backgroundColor: snapshot.isDraggingOver
                      ? "action.hover"
                      : "transparent",
                    borderRadius: 1,
                    minHeight: 200,
                  }}
                >
                  {unassignedSubDivisions.length === 0 ? (
                    <Box
                      sx={{
                        textAlign: "center",
                        py: 4,
                        color: "text.secondary",
                      }}
                    >
                      <Typography variant="body2">
                        All sub-divisions are assigned
                      </Typography>
                    </Box>
                  ) : (
                    unassignedSubDivisions.map((sub, index) => (
                      <Draggable
                        key={sub.id}
                        draggableId={sub.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            sx={{
                              mb: 1,
                              cursor: "grab",
                              opacity: snapshot.isDragging ? 0.5 : 1,
                              boxShadow: snapshot.isDragging ? 4 : 1,
                              "&:hover": {
                                boxShadow: 2,
                              },
                            }}
                          >
                            <CardContent
                              sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}
                            >
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                              >
                                <Box {...provided.dragHandleProps}>
                                  <DragIndicatorIcon
                                    sx={{ color: "text.secondary" }}
                                  />
                                </Box>
                                <Checkbox
                                  size="small"
                                  checked={selectedSubDivisions.includes(
                                    sub.id
                                  )}
                                  onChange={() =>
                                    handleToggleSubDivisionSelection(sub.id)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                />
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography
                                    variant="body2"
                                    fontWeight={500}
                                    noWrap
                                  >
                                    {sub.subDivision}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    noWrap
                                  >
                                    {sub.companyId}
                                  </Typography>
                                </Box>
                              </Stack>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))
                  )}
                  {provided.placeholder}
                </Box>
              )}
            </Droppable>
          </Paper>
        </Grid>

        {/* Right Panel - Divisions */}
        <Grid item xs={12} md={8}>
          <Paper
            sx={{
              p: 2,
              height: "calc(100vh - 200px)",
              display: "flex",
              flexDirection: "column",
              borderRadius: 2,
              boxShadow: 2,
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              mb={2}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <BusinessIcon color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  Divisions
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="success"
                onClick={handleSaveAll}
                disabled={divisions.length === 0}
              >
                Save All Changes
              </Button>
            </Stack>

            {/* Create Division Input */}
            <Stack direction="row" spacing={1} mb={2}>
              <TextField
                size="small"
                placeholder="Enter division name"
                value={newDivisionName}
                onChange={(e) => setNewDivisionName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleCreateDivision();
                  }
                }}
                sx={{ flex: 1 }}
              />
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleCreateDivision}
              >
                Create Division
              </Button>
            </Stack>

            <Box
              sx={{
                flex: 1,
                overflowY: "auto",
                pr: 1,
              }}
            >
              {divisions.length === 0 ? (
                <Box
                  sx={{
                    textAlign: "center",
                    py: 8,
                    color: "text.secondary",
                    border: "2px dashed",
                    borderColor: "divider",
                    borderRadius: 2,
                  }}
                >
                  <BusinessIcon sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                  <Typography variant="h6" gutterBottom>
                    No divisions yet
                  </Typography>
                  <Typography variant="body2">
                    Create a division to start organizing sub-divisions
                  </Typography>
                </Box>
              ) : (
                divisions.map((division, divisionIndex) => (
                  <Droppable
                    key={division.id || divisionIndex}
                    droppableId={`division-${divisionIndex}`}
                  >
                    {(provided, snapshot) => (
                      <Card
                        sx={{
                          mb: 2,
                          border: snapshot.isDraggingOver
                            ? "2px dashed"
                            : "1px solid",
                          borderColor: snapshot.isDraggingOver
                            ? "primary.main"
                            : "divider",
                          backgroundColor: snapshot.isDraggingOver
                            ? "action.hover"
                            : "background.paper",
                        }}
                      >
                        <CardContent>
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            mb={2}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <BusinessIcon color="primary" fontSize="small" />
                              <Typography variant="h6" fontWeight={600}>
                                {division.division}
                              </Typography>
                              <Chip
                                label={`${
                                  division.subDivisions?.length || 0
                                } sub-divisions`}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            </Box>
                            <Stack direction="row" spacing={1}>
                              {selectedSubDivisions.length > 0 && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() =>
                                    handleAssignSelectedToDivision(
                                      divisionIndex
                                    )
                                  }
                                >
                                  Assign Selected ({selectedSubDivisions.length}
                                  )
                                </Button>
                              )}
                              <Tooltip title="Edit division">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    handleEditDivision(divisionIndex)
                                  }
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete division">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() =>
                                    handleDeleteDivision(divisionIndex)
                                  }
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </Stack>

                          <Divider sx={{ mb: 2 }} />

                          <Box
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            sx={{
                              minHeight: 100,
                              p: 1,
                              borderRadius: 1,
                            }}
                          >
                            {division.subDivisions?.length === 0 ? (
                              <Box
                                sx={{
                                  textAlign: "center",
                                  py: 4,
                                  color: "text.secondary",
                                  border: "1px dashed",
                                  borderColor: "divider",
                                  borderRadius: 1,
                                }}
                              >
                                <Typography variant="body2">
                                  Drop sub-divisions here
                                </Typography>
                              </Box>
                            ) : (
                              division.subDivisions.map((sub, subIndex) => (
                                <Draggable
                                  key={
                                    sub.id || `sub-${sub.companyId}-${subIndex}`
                                  }
                                  draggableId={
                                    sub.id || `sub-${sub.companyId}-${subIndex}`
                                  }
                                  index={subIndex}
                                >
                                  {(provided, snapshot) => (
                                    <Card
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      sx={{
                                        mb: 1,
                                        cursor: "grab",
                                        opacity: snapshot.isDragging ? 0.5 : 1,
                                        boxShadow: snapshot.isDragging ? 4 : 1,
                                        "&:hover": {
                                          boxShadow: 2,
                                        },
                                      }}
                                    >
                                      <CardContent
                                        sx={{
                                          p: 1.5,
                                          "&:last-child": { pb: 1.5 },
                                        }}
                                      >
                                        <Stack
                                          direction="row"
                                          alignItems="center"
                                          spacing={1}
                                        >
                                          <Box {...provided.dragHandleProps}>
                                            <DragIndicatorIcon
                                              sx={{ color: "text.secondary" }}
                                            />
                                          </Box>
                                          <CategoryIcon
                                            fontSize="small"
                                            color="action"
                                          />
                                          <Box sx={{ flex: 1, minWidth: 0 }}>
                                            <Typography
                                              variant="body2"
                                              fontWeight={500}
                                              noWrap
                                            >
                                              {sub.subDivision}
                                            </Typography>
                                            <Typography
                                              variant="caption"
                                              color="text.secondary"
                                              noWrap
                                            >
                                              {sub.companyId}
                                            </Typography>
                                          </Box>
                                          <Tooltip title="Edit">
                                            <IconButton
                                              size="small"
                                              onClick={() =>
                                                handleEditSubDivision(
                                                  divisionIndex,
                                                  subIndex
                                                )
                                              }
                                            >
                                              <EditIcon fontSize="small" />
                                            </IconButton>
                                          </Tooltip>
                                          <Tooltip title="Remove">
                                            <IconButton
                                              size="small"
                                              color="error"
                                              onClick={() =>
                                                handleDeleteSubDivision(
                                                  divisionIndex,
                                                  subIndex
                                                )
                                              }
                                            >
                                              <DeleteIcon fontSize="small" />
                                            </IconButton>
                                          </Tooltip>
                                        </Stack>
                                      </CardContent>
                                    </Card>
                                  )}
                                </Draggable>
                              ))
                            )}
                            {provided.placeholder}
                          </Box>
                        </CardContent>
                      </Card>
                    )}
                  </Droppable>
                ))
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <EditClusterDialog
        open={editDialog.open}
        type={editDialog.type}
        initialData={editDialog.initialData}
        onClose={() =>
          setEditDialog({ open: false, type: null, initialData: null })
        }
        onSubmit={handleSaveDialog}
        saving={false}
        languageOptions={[]}
        editionOptions={[]}
        pubTypeOptions={[]}
        pubCategoryOptions={[]}
      />
    </DragDropContext>
  );
};

ClusterBuilder.propTypes = {
  clientId: PropTypes.string,
  onSave: PropTypes.func,
};

export default ClusterBuilder;
