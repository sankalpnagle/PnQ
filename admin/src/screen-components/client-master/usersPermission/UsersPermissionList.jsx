import PropTypes from "prop-types";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import AddIcon from "@mui/icons-material/Add";

const UsersPermissionList = ({
  users,
  onSelectUser,
  onAddNew,
  selectedLoginName,
}) => {
  const safeUsers = Array.isArray(users) ? users : [];

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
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
          mb: 1.5,
        }}
      >
        <Typography sx={{ fontSize: "0.95rem", fontWeight: 600 }}>
          Client Users
        </Typography>
        <Button
          size="small"
          variant="contained"
          startIcon={<AddIcon fontSize="small" />}
          onClick={onAddNew}
        >
          Add User
        </Button>
      </Box>

      <Divider sx={{ mb: 1.5 }} />

      {safeUsers.length === 0 ? (
        <Typography sx={{ fontSize: "0.85rem", color: "text.secondary" }}>
          No users found for this client.
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {safeUsers.map((user, index) => {
            const isSelected = user.loginName === selectedLoginName;
            const initials =
              user.fullName?.charAt(0) ||
              user.userName?.charAt(0) ||
              user.loginName?.charAt(0) ||
              "?";

            return (
              <Paper
                key={user.loginName || index}
                variant={isSelected ? "outlined" : "elevation"}
                elevation={isSelected ? 0 : 1}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  borderColor: isSelected ? "primary.main" : "divider",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  bgcolor: isSelected
                    ? "primary.lighter"
                    : "background.default",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    boxShadow: 3,
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Avatar
                    sx={{
                      bgcolor: isSelected ? "primary.main" : "primary.light",
                      width: 36,
                      height: 36,
                    }}
                  >
                    {initials.toUpperCase()}
                  </Avatar>

                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.75,
                        mb: 0.25,
                      }}
                    >
                      <Typography sx={{ fontSize: "0.95rem", fontWeight: 600 }}>
                        {user.fullName || user.userName || user.loginName}
                      </Typography>
                      <Chip
                        size="small"
                        label={user.isActive === "Y" ? "Active" : "Inactive"}
                        color={user.isActive === "Y" ? "success" : "default"}
                        variant={user.isActive === "Y" ? "filled" : "outlined"}
                      />
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ fontSize: "0.8rem", color: "text.secondary" }}
                    >
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <PersonIcon sx={{ fontSize: 16 }} />
                        <Typography sx={{ fontSize: "0.8rem" }}>
                          {user.loginName}
                        </Typography>
                      </Stack>
                      {user.email && (
                        <Stack
                          direction="row"
                          spacing={0.5}
                          alignItems="center"
                        >
                          <MailOutlineIcon sx={{ fontSize: 16 }} />
                          <Typography sx={{ fontSize: "0.8rem" }}>
                            {user.email}
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  </Box>
                </Box>

                <Button
                  size="small"
                  variant={isSelected ? "outlined" : "contained"}
                  onClick={() => onSelectUser(user)}
                >
                  {isSelected ? "Editing" : "Edit"}
                </Button>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Paper>
  );
};

UsersPermissionList.propTypes = {
  users: PropTypes.arrayOf(PropTypes.object),
  onSelectUser: PropTypes.func.isRequired,
  onAddNew: PropTypes.func.isRequired,
  selectedLoginName: PropTypes.string,
};

export default UsersPermissionList;
