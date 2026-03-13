import PropTypes from "prop-types";
import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import ViewListIcon from "@mui/icons-material/ViewList";
import AppsIcon from "@mui/icons-material/Apps";
import { useState } from "react";
import toast from "react-hot-toast";
import { updateUser } from "../../../api/masters/userMaster";

const UsersScreenPermissions = ({ initialState, row, onPermissionsUpdated }) => {
  const rawPermissions = initialState?.screenPermissions?.flat() || [];
  const screens = rawPermissions.filter((item) => item.screenId);

  const [selectedScreenId, setSelectedScreenId] = useState(null);
  const [toolData, setToolData] = useState([]);
  const [screenUpdateId, setScreenUpdateId] = useState(null);
  const [toolUpdateId, setToolUpdateId] = useState(null);

  const handleSelectScreen = (screen) => {
    if (selectedScreenId === screen.screenId) {
      setSelectedScreenId(null);
      setToolData([]);
    } else {
      setSelectedScreenId(screen.screenId);
      const tools = (screen.tools || []).slice().sort((a, b) =>
        (a.toolName || "").localeCompare(b.toolName || "")
      );
      setToolData(tools);
    }
  };

  const handleScreenToggle = async (screen) => {
    const nextPermission = !screen.permission;

    const payload = {
      userType: "CL",
      loginName: row?.loginName,
      screenPermission: [
        {
          name: screen?.screenName || screen?.name,
          screenId: screen.screenId,
          permission: nextPermission,
        },
      ],
    };

    try {
      setScreenUpdateId(screen.screenId);
      const response = await updateUser(payload);
      if (response.statusCode === 1) {
        toast.success(response.message);
        onPermissionsUpdated && onPermissionsUpdated();
      }
    } catch (error) {
      toast.error("Failed to update screen permission");
    } finally {
      setScreenUpdateId(null);
    }
  };

  const handleToolToggle = async (tool) => {
    const nextPermission = !tool.permission;

    const updatedToolData = toolData.map((item) =>
      item.toolId === tool.toolId
        ? { ...item, permission: nextPermission }
        : item
    );
    setToolData(updatedToolData);

    const payload = {
      userType: "CL",
      loginName: row?.loginName,
      toolPermission: [
        {
          screenId: selectedScreenId,
          name: tool.toolName,
          toolId: tool.toolId,
          permission: nextPermission,
        },
      ],
    };

    try {
      setToolUpdateId(tool.toolId);
      const response = await updateUser(payload);
      if (response.statusCode === 1) {
        toast.success(response.message);
      }
    } catch (error) {
      toast.error("Failed to update button permission");
      setToolData(toolData);
    } finally {
      setToolUpdateId(null);
    }
  };

  if (!screens.length) {
    return (
      <Typography sx={{ fontSize: "0.85rem", color: "text.secondary" }}>
        No screen permissions configured for this user.
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: 2,
      }}
    >
      <Paper
        elevation={1}
        sx={{
          flex: 1,
          p: 1.5,
          borderRadius: 3,
          bgcolor: "background.paper",
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <ViewListIcon fontSize="small" />
            <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
              Screens
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", fontSize: "0.7rem" }}
          >
            Changes are saved automatically
          </Typography>
        </Box>

        <Stack spacing={1} sx={{ maxHeight: 280, overflowY: "auto" }}>
          {screens.map((screen) => {
            const isSelected = selectedScreenId === screen.screenId;
            const activeToolsCount =
              (screen.tools || []).filter((t) => t.permission).length || 0;

            return (
              <Paper
                key={screen.screenId}
                variant={isSelected ? "outlined" : "elevation"}
                elevation={isSelected ? 0 : 1}
                sx={{
                  p: 1,
                  borderRadius: 2,
                  borderColor: isSelected ? "primary.main" : "divider",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  bgcolor: isSelected
                    ? "primary.lighter"
                    : "background.default",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    boxShadow: 3,
                    transform: "translateY(-1px)",
                  },
                }}
                onClick={() => handleSelectScreen(screen)}
              >
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
                  <Typography
                    sx={{ fontSize: "0.85rem", fontWeight: 600 }}
                    noWrap
                  >
                    {screen?.screenName || screen?.name}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      size="small"
                      label={screen.permission ? "Allowed" : "Blocked"}
                      color={screen.permission ? "success" : "default"}
                      variant={screen.permission ? "filled" : "outlined"}
                    />
                    {!!(screen.tools || []).length && (
                      <Chip
                        size="small"
                        label={`${activeToolsCount} / ${
                          (screen.tools || []).length
                        } tools`}
                        variant="outlined"
                      />
                    )}
                  </Stack>
                </Box>

                <Tooltip title="Toggle screen permission">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleScreenToggle(screen);
                    }}
                  >
                    {screenUpdateId === screen.screenId ? (
                      <CircularProgress size={18} />
                    ) : (
                      <Switch
                        size="small"
                        checked={screen.permission}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleScreenToggle(screen);
                        }}
                      />
                    )}
                  </IconButton>
                </Tooltip>
              </Paper>
            );
          })}
        </Stack>
      </Paper>

      <Paper
        elevation={1}
        sx={{
          flex: 1,
          p: 1.5,
          borderRadius: 3,
          bgcolor: "background.paper",
          border: (theme) => `1px solid ${theme.palette.divider}`,
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1.5 }}
        >
          <AppsIcon fontSize="small" />
          <Typography sx={{ fontSize: "0.9rem", fontWeight: 600 }}>
            Buttons / Tools
          </Typography>
        </Stack>

        {selectedScreenId && toolData.length > 0 ? (
          <Stack spacing={1} sx={{ maxHeight: 280, overflowY: "auto" }}>
            {toolData.map((tool) => (
              <Paper
                key={tool.toolId}
                sx={{
                  p: 0.75,
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  bgcolor: "background.default",
                }}
              >
                <Typography sx={{ fontSize: "0.85rem" }}>
                  {tool.toolName}
                </Typography>
                <Switch
                  size="small"
                  checked={tool.permission}
                  onChange={() => handleToolToggle(tool)}
                  disabled={toolUpdateId === tool.toolId}
                />
              </Paper>
            ))}
          </Stack>
        ) : (
          <Typography sx={{ fontSize: "0.8rem", color: "text.secondary" }}>
            Select a screen on the left to manage its buttons and tools.
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

UsersScreenPermissions.propTypes = {
  initialState: PropTypes.object.isRequired,
  row: PropTypes.object.isRequired,
  onPermissionsUpdated: PropTypes.func,
};

export default UsersScreenPermissions;



