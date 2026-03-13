import {
  Stack,
  Typography,
  Card,
  CardContent,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Chip,
  Grid,
  Paper,
  useTheme,
  Button,
} from "@mui/material";
import PropTypes from "prop-types";
import { useMemo, useState } from "react";
import { snack } from "../../../../@core/providers/SnackProvider";
import { updateUser } from "../../../../api/masters/userMaster";

const COMPETITIONS = ["All", "Top"];
const DEFAULTSCEENS = ["printHeadlines", "onlineHeadlines", "bothHeadlines"];

const Selection = (props) => {
  const { initialState, row, fetchAdminDetails } = props;
  const [editedSelections, setEditedSelections] = useState([]);
  const [addUpdateLoading, setAddUpdateLoading] = useState(false);
  const theme = useTheme();

  const selections = useMemo(() => {
    return initialState?.screenPermissions
      ?.flatMap((i) => i)
      .filter((i) => Boolean(i.type));
  }, [initialState]);

  // Initialize edited selections
  useMemo(() => {
    if (selections && selections.length > 0) {
      setEditedSelections(selections.map((s) => ({ ...s })));
    }
  }, [selections]);

  const getOptionsForSelection = (name) => {
    switch (name) {
      case "competition":
        return COMPETITIONS;
      case "defaultScreen":
        return DEFAULTSCEENS;
      default:
        return [];
    }
  };

  const handleOptionChange = (index, newOption) => {
    const updated = [...editedSelections];
    updated[index].option = newOption;
    setEditedSelections(updated);
  };

  const handlePermissionChange = (index) => {
    const updated = [...editedSelections];
    updated[index].permission = !updated[index].permission;
    setEditedSelections(updated);
  };

  const sendModifiedClients = async () => {
    try {
      setAddUpdateLoading(true);
      const modifiedData = editedSelections.map((selection) => ({
        type: "selection",
        name: selection.name,
        option: selection.option,
        permission: selection.permission,
      }));
      const requestData = {
        loginName: row?.loginName,
        userType: "CL",
        updateType: "SELECTION",
        selectionPermission: modifiedData,
      };
      const response = await updateUser(requestData);
      if (response.statusCode === 1) {
        snack.success(response.message);
        fetchAdminDetails();
      }
    } catch (error) {
      snack.error("Something went wrong");
    } finally {
      setAddUpdateLoading(false);
    }
  };

  return (
    <Stack spacing={3} sx={{ p: 2 }}>
      <Box>
        <Typography
          variant="h5"
          sx={{ fontWeight: 600, mb: 2, color: theme.palette.primary.main }}
        >
          📋 Default Selection
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: theme.palette.text.secondary, mb: 3 }}
        >
          Configure default selections and permissions for user access
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {editedSelections.map((selection, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <Card
              sx={{
                background: theme.palette.background.paper,
                border: `2px solid ${theme.palette.divider}`,
                borderRadius: "12px",
                transition: "all 0.3s ease",
                "&:hover": {
                  boxShadow: theme.shadows[8],
                  transform: "translateY(-2px)",
                  borderColor: theme.palette.primary.main,
                },
              }}
            >
              <CardContent sx={{ "&:last-child": { pb: 2 } }}>
                {/* Header with Type Badge */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      textTransform: "capitalize",
                      color: theme.palette.text.primary,
                    }}
                  >
                    {selection.name}
                  </Typography>
                  <Chip
                    label={selection.type}
                    color="primary"
                    variant="outlined"
                    size="small"
                    sx={{ textTransform: "capitalize" }}
                  />
                </Box>

                {/* Option Selector */}
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel sx={{ fontWeight: 500 }}>Option</InputLabel>
                  <Select
                    value={selection.option}
                    label="Option"
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    sx={{
                      background: theme.palette.background.default,
                      borderRadius: "8px",
                      "& .MuiOutlinedInput-root": {
                        "&:hover fieldset": {
                          borderColor: theme.palette.primary.main,
                        },
                      },
                    }}
                  >
                    {getOptionsForSelection(selection.name).map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Permission Toggle */}
                <Paper
                  elevation={0}
                  sx={{
                    background: theme.palette.background.default,
                    p: 1.5,
                    borderRadius: "8px",
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={selection.permission}
                        onChange={() => handlePermissionChange(index)}
                        color="success"
                      />
                    }
                    label={
                      <Box sx={{ ml: 1 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: theme.palette.text.primary,
                          }}
                        >
                          Permission
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: theme.palette.text.secondary }}
                        >
                          {selection.permission ? "✓ Enabled" : "✗ Disabled"}
                        </Typography>
                      </Box>
                    }
                    sx={{ m: 0, width: "100%" }}
                  />
                </Paper>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {editedSelections.length === 0 && (
        <Paper
          sx={{
            p: 4,
            textAlign: "center",
            background: theme.palette.background.default,
            borderRadius: "8px",
            border: `2px dashed ${theme.palette.divider}`,
          }}
        >
          <Typography
            variant="body1"
            sx={{ color: theme.palette.text.secondary }}
          >
            No selections available
          </Typography>
        </Paper>
      )}

      {editedSelections.length > 0 && (
        <Box
          sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 3 }}
        >
          <Button
            variant="contained"
            color="primary"
            onClick={sendModifiedClients}
            disabled={addUpdateLoading}
          >
            {addUpdateLoading ? "Saving..." : "Save Changes"}
          </Button>
        </Box>
      )}
    </Stack>
  );
};

export default Selection;

Selection.propTypes = {
  initialState: PropTypes.object.isRequired,
  row: PropTypes.object.isRequired,
  fetchAdminDetails: PropTypes.func.isRequired,
};
