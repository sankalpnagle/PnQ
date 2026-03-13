import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  CircularProgress,
  Paper,
  Typography,
  Button,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Fade,
  Chip,
  alpha,
  useTheme,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import PersonIcon from "@mui/icons-material/Person";
import ScreenLockPortraitIcon from "@mui/icons-material/ScreenLockPortrait";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import TuneIcon from "@mui/icons-material/Tune";
import CloseIcon from "@mui/icons-material/Close";
import {
  getUserData,
  usersMasterList,
  updateUser,
} from "../../../api/masters/userMaster";
import { useApiQuery } from "../../../hooks/useApiQuery";
import UsersPermissionList from "./UsersPermissionList";
import UsersPermissionForm from "./UsersPermissionForm";
import UsersScreenPermissions from "./UsersScreenPermissions";
import AddClients from "../../master/user-master/components/AddClientsNew";
import Selection from "../../master/user-master/components/Selection";
import toast from "react-hot-toast";

// Panel identifiers
const PANELS = {
  NONE: null,
  USER_INFO: "user_info",
  SCREEN_PERMS: "screen_perms",
  CLIENT_ACCESS: "client_access",
  SELECTION: "selection",
};

// Panel metadata for display
const PANEL_META = {
  [PANELS.USER_INFO]: {
    label: "Edit User",
    icon: <PersonIcon />,
    color: "#6366f1",
  },
  [PANELS.SCREEN_PERMS]: {
    label: "Screen Permissions",
    icon: <ScreenLockPortraitIcon />,
    color: "#0ea5e9",
  },
  [PANELS.CLIENT_ACCESS]: {
    label: "Client Access",
    icon: <PeopleAltIcon />,
    color: "#10b981",
  },
  [PANELS.SELECTION]: {
    label: "Default Selection",
    icon: <TuneIcon />,
    color: "#f59e0b",
  },
};

const UsersPermission = ({ clientId }) => {
  const theme = useTheme();
  const [selectedUser, setSelectedUser] = useState(null);
  const [mode, setMode] = useState("add");
  const [userDetails, setUserDetails] = useState(null);
  const [userPermissions, setUserPermissions] = useState(null);
  const [permissionsLoading, setPermissionsLoading] = useState(false);

  // Active panel for edit mode (driven by SpeedDial)
  const [activePanel, setActivePanel] = useState(PANELS.NONE);

  // AddClients state
  const [modifiedClients, setModifiedClients] = useState([]);
  const [clientUpdateLoading, setClientUpdateLoading] = useState(false);

  const {
    data: users,
    isLoading,
    error,
    refetch,
  } = useApiQuery({
    key: "usersMasterList",
    apiFn: usersMasterList,
    params: { clientId, userType: "CL" },
    enabled: !!clientId,
  });

  const hasUsers = Array.isArray(users) && users.length > 0;

  const fetchUserDetails = useCallback(async (loginName) => {
    if (!loginName) return;
    try {
      setPermissionsLoading(true);
      const response = await getUserData({ loginName, userType: "CL" });
      setUserDetails(response.userInfo || null);
      setUserPermissions(response.permissions || null);
    } catch {
      setUserDetails(null);
      setUserPermissions(null);
    } finally {
      setPermissionsLoading(false);
    }
  }, []);

  // ─── handlers ───────────────────────────────────────────────
  const handleAddNew = () => {
    setSelectedUser(null);
    setMode("add");
    setActivePanel(PANELS.NONE);
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setMode("edit");
    setActivePanel(PANELS.USER_INFO); // default to user info
  };

  const handlePanelSelect = (panel) => {
    setActivePanel(panel);
  };

  const handleSaveClients = async () => {
    try {
      setClientUpdateLoading(true);
      const modifiedData = modifiedClients.map((c) => ({
        clientId: c.id,
        clientName: c.clientName,
        sortOrder: c.sortOrder,
        isActive: c.active ? "Y" : "N",
      }));
      const response = await updateUser({
        loginName: selectedUser?.loginName,
        userType: "CL",
        clientPermission: modifiedData,
      });
      if (response.statusCode === 1) {
        toast.success(response.message);
        fetchUserDetails(selectedUser.loginName);
        setModifiedClients([]);
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setClientUpdateLoading(false);
    }
  };

  const handleSaved = () => {
    refetch?.();
    if (mode === "add") {
      setSelectedUser(null);
      setUserDetails(null);
      setUserPermissions(null);
    } else if (selectedUser?.loginName) {
      fetchUserDetails(selectedUser.loginName);
    }
  };

  const handleCancelEdit = () => {
    setSelectedUser(null);
    setMode("add");
    setActivePanel(PANELS.NONE);
    setUserDetails(null);
    setUserPermissions(null);
  };

  useEffect(() => {
    if (mode === "edit" && selectedUser?.loginName) {
      fetchUserDetails(selectedUser.loginName);
      setModifiedClients([]);
    } else {
      setUserDetails(null);
      setUserPermissions(null);
      setModifiedClients([]);
    }
  }, [mode, selectedUser?.loginName, fetchUserDetails]);

  // SpeedDial actions — only when editing
  const speedDialActions = useMemo(
    () =>
      Object.entries(PANEL_META).map(([key, meta]) => ({
        key,
        icon: meta.icon,
        name: meta.label,
        onClick: () => handlePanelSelect(key),
      })),
    []
  );

  // ─── guards ─────────────────────────────────────────────────
  if (!clientId) {
    return <Typography>Please select a client to manage users.</Typography>;
  }

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          py: 4,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error">
        Failed to load user permissions. Please try again.
      </Typography>
    );
  }

  // ─── active panel header chip ───────────────────────────────
  const activeMeta = activePanel ? PANEL_META[activePanel] : null;

  // ─── render ─────────────────────────────────────────────────
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Typography sx={{ fontSize: "1.1em", fontWeight: 600 }}>
        Users & Permissions for Client: {clientId}
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 2,
          alignItems: "flex-start",
        }}
      >
        {/* ── Left: User list ─────────────────────────────── */}
        <Box sx={{ flex: { xs: "unset", md: "0 0 35%" }, position: "relative" }}>
          <UsersPermissionList
            users={users}
            onSelectUser={handleSelectUser}
            onAddNew={handleAddNew}
            selectedLoginName={selectedUser?.loginName}
          />
          {/* ── SpeedDial Moved to Left Sidebar ──────── */}
          {mode === "edit" && selectedUser && (
            <SpeedDial
              ariaLabel="User permission actions"
              sx={{
                position: "fixed",
                bottom: 30,
                left: 30,
                zIndex: 1050,
                "& .MuiFab-primary": {
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  boxShadow: `0 4px 20px ${alpha(
                    theme.palette.primary.main,
                    0.4
                  )}`,
                  "&:hover": {
                    background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
                  },
                },
              }}
              icon={
                <SpeedDialIcon icon={<EditIcon />} openIcon={<CloseIcon />} />
              }
            >
              {speedDialActions.map((action) => {
                const isActive = activePanel === action.key;
                return (
                  <SpeedDialAction
                    key={action.key}
                    icon={action.icon}
                    tooltipTitle={action.name}
                    onClick={action.onClick}
                    FabProps={{
                      sx: {
                        bgcolor: isActive
                          ? PANEL_META[action.key].color
                          : "background.paper",
                        color: isActive ? "#fff" : PANEL_META[action.key].color,
                        border: `2px solid ${alpha(
                          PANEL_META[action.key].color,
                          isActive ? 1 : 0.3
                        )}`,
                        boxShadow: isActive
                          ? `0 2px 12px ${alpha(
                            PANEL_META[action.key].color,
                            0.45
                          )}`
                          : "none",
                        transition: "all 0.25s ease",
                        "&:hover": {
                          bgcolor: isActive
                            ? PANEL_META[action.key].color
                            : alpha(PANEL_META[action.key].color, 0.1),
                          transform: "scale(1.1)",
                        },
                      },
                    }}
                  />
                );
              })}
            </SpeedDial>
          )}
        </Box>

        {/* ── Right: Content area ─────────────────────────── */}
        <Box sx={{ flex: 1, width: "100%", position: "relative", minHeight: 420 }}>
          {/* ─── ADD mode → show create form ────────────── */}
          {mode === "add" && (
            <Fade in>
              <div>
                <UsersPermissionForm
                  mode="add"
                  clientId={clientId}
                  onSaved={handleSaved}
                />
              </div>
            </Fade>
          )}

          {/* ─── EDIT mode → panel content + SpeedDial ──── */}
          {mode === "edit" && selectedUser && (
            <>
              {/* Active panel header bar */}
              {activeMeta && (
                <Fade in key={activePanel}>
                  <Paper
                    elevation={0}
                    sx={{
                      mb: 2,
                      px: 2,
                      py: 1.25,
                      borderRadius: 3,
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      background: `linear-gradient(135deg, ${alpha(
                        activeMeta.color,
                        0.08
                      )}, ${alpha(activeMeta.color, 0.02)})`,
                      border: `1px solid ${alpha(activeMeta.color, 0.2)}`,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flex: 1,
                      }}
                    >
                      <Box sx={{ color: activeMeta.color, display: "flex" }}>
                        {activeMeta.icon}
                      </Box>
                      <Typography sx={{ fontWeight: 600, fontSize: "0.95rem" }}>
                        {activeMeta.label}
                      </Typography>
                    </Box>
                    <Chip
                      label={
                        userDetails?.fullName ||
                        userDetails?.userName ||
                        selectedUser?.loginName
                      }
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 500,
                        borderColor: alpha(activeMeta.color, 0.3),
                        color: activeMeta.color,
                      }}
                    />
                  </Paper>
                </Fade>
              )}

              {/* Panel body */}
              <Box>
                {permissionsLoading ? (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      py: 6,
                    }}
                  >
                    <CircularProgress size={28} />
                  </Box>
                ) : (
                  <>
                    {/* USER INFO panel */}
                    {activePanel === PANELS.USER_INFO && (
                      <Fade in>
                        <div>
                          <UsersPermissionForm
                            mode="edit"
                            clientId={clientId}
                            initialUser={userDetails || selectedUser}
                            onSaved={handleSaved}
                            onCancelEdit={handleCancelEdit}
                          />
                        </div>
                      </Fade>
                    )}

                    {/* SCREEN PERMISSIONS panel */}
                    {activePanel === PANELS.SCREEN_PERMS && (
                      <Fade in>
                        <Paper
                          elevation={2}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            border: `1px solid ${theme.palette.divider}`,
                          }}
                        >
                          {userPermissions ? (
                            <UsersScreenPermissions
                              initialState={userPermissions}
                              row={userDetails || selectedUser}
                              onPermissionsUpdated={() =>
                                fetchUserDetails(selectedUser.loginName)
                              }
                            />
                          ) : (
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                color: "text.secondary",
                              }}
                            >
                              Permissions data is not available.
                            </Typography>
                          )}
                        </Paper>
                      </Fade>
                    )}

                    {/* CLIENT ACCESS panel */}
                    {activePanel === PANELS.CLIENT_ACCESS && (
                      <Fade in>
                        <Paper
                          elevation={2}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            border: `1px solid ${theme.palette.divider}`,
                          }}
                        >
                          {userPermissions ? (
                            <>
                              <AddClients
                                row={userDetails || selectedUser}
                                modifiedClients={modifiedClients}
                                setModifiedClients={setModifiedClients}
                                initialState={userPermissions}
                                open={mode === "edit"}
                                clientId={clientId}
                              />
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "flex-end",
                                  mt: 2,
                                }}
                              >
                                <Button
                                  variant="contained"
                                  color="primary"
                                  size="small"
                                  onClick={handleSaveClients}
                                  disabled={
                                    clientUpdateLoading ||
                                    modifiedClients.length === 0
                                  }
                                  startIcon={
                                    clientUpdateLoading && (
                                      <CircularProgress
                                        size="1rem"
                                        color="inherit"
                                      />
                                    )
                                  }
                                  sx={{ borderRadius: 2 }}
                                >
                                  {clientUpdateLoading
                                    ? "Saving..."
                                    : "Save Clients"}
                                </Button>
                              </Box>
                            </>
                          ) : (
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                color: "text.secondary",
                              }}
                            >
                              Client data is not available.
                            </Typography>
                          )}
                        </Paper>
                      </Fade>
                    )}

                    {/* DEFAULT SELECTION panel */}
                    {activePanel === PANELS.SELECTION && (
                      <Fade in>
                        <Paper
                          elevation={2}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            border: `1px solid ${theme.palette.divider}`,
                          }}
                        >
                          {userPermissions ? (
                            <Selection
                              initialState={userPermissions}
                              row={userDetails || selectedUser}
                              fetchAdminDetails={() =>
                                fetchUserDetails(selectedUser.loginName)
                              }
                            />
                          ) : (
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                color: "text.secondary",
                              }}
                            >
                              Selection data is not available.
                            </Typography>
                          )}
                        </Paper>
                      </Fade>
                    )}
                  </>
                )}
              </Box>

            </>
          )}

        </Box>

      </Box>

    </Box>
  );
};

UsersPermission.propTypes = {
  clientId: PropTypes.string,
};

export default UsersPermission;
