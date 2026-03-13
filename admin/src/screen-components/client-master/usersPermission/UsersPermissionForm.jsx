import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from "@mui/material";
import toast from "react-hot-toast";
import CustomTextField from "../../../@core/CutsomTextField";
import YesOrNo from "../../../@core/YesOrNo";
import { generatePassword } from "../../master/user-master/common";
import { addUser, updateUser } from "../../../api/masters/userMaster";

const UsersPermissionForm = ({
  mode,
  clientId,
  initialUser,
  onSaved,
  onCancelEdit,
}) => {
  const [active, setActive] = useState("Y");
  const [userName, setUserName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  // Populate form when editing / reset when switching mode
  useEffect(() => {
    if (mode === "edit" && initialUser) {
      setActive(initialUser.isActive ?? "Y");
      setUserName(initialUser.userName || "");
      setLoginName(initialUser.loginName || "");
      setPassword(initialUser.password || "");
      setEmail(initialUser.email || "");
      setFullName(initialUser.fullName || "");
    } else if (mode === "add") {
      setActive("Y");
      setUserName("");
      setLoginName("");
      setPassword("");
      setEmail("");
      setFullName("");
    }
  }, [mode, initialUser]);

  // Auto-generate password in Add mode
  useEffect(() => {
    if (mode === "add" && userName && loginName) {
      const generatedPassword = generatePassword(userName, loginName);
      setPassword(generatedPassword);
    }
  }, [mode, userName, loginName]);

  const handleSubmit = async () => {
    if (!clientId) {
      toast.error("Client ID is required.");
      return;
    }
    if (!userName || !loginName || !password) {
      toast.error("User Name, Login Name and Password are required.");
      return;
    }

    const payload = {
      userType: "CL",
      clientId,
      userName,
      loginName,
      password,
      email,
      fullName,
      isActive: active,
    };

    try {
      setLoading(true);

      const response =
        mode === "add"
          ? await addUser(payload)
          : await updateUser({
            ...payload,
            // ensure backend can identify the user
            loginName: initialUser?.loginName || loginName,
          });

      if (response?.statusCode === 1) {
        toast.success(response.message || "User saved successfully.");
        if (mode === "add") {
          setUserName("");
          setLoginName("");
          setPassword("");
          setEmail("");
          setFullName("");
        }
        onSaved && onSaved();
      } else {
        toast.error(
          response?.message || "Failed to save user. Please try again."
        );
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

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
      <Typography sx={{ fontSize: "0.95rem", fontWeight: 600, mb: 1 }}>
        {mode === "add" ? "Create New User" : "Edit User"}
      </Typography>

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        <YesOrNo
          mapValue={[
            { name: "Yes", id: "Y" },
            { name: "No", id: "N" },
          ]}
          placeholder="Active"
          value={active}
          setValue={setActive}
          isYN
          keyId={"id"}
          keyName={"name"}
        />

        <CustomTextField
          width={"100%"}
          type={"text"}
          value={userName}
          setValue={setUserName}
          placeholder={"User Name"}
          isMediumSize
        />

        <CustomTextField
          width={"100%"}
          type={"text"}
          value={fullName}
          setValue={setFullName}
          placeholder={"Full Name"}
          isMediumSize
        />

        <CustomTextField
          width={"100%"}
          type={"email"}
          value={email}
          setValue={setEmail}
          placeholder={"Email"}
          isMediumSize
        />

        <CustomTextField
          width={"100%"}
          type={"text"}
          value={loginName}
          setValue={setLoginName}
          placeholder={"Login Name"}
          isMediumSize
          isDisabled={mode === "edit"}
        />

        <CustomTextField
          width={"100%"}
          type={"password"}
          value={password}
          setValue={setPassword}
          placeholder={"Password"}
          autoComplete={"new-password"}
          isMediumSize
        />
      </Box>

      <Box
        mt={2}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 1,
        }}
      >
        {mode === "edit" && (
          <Button
            variant="outlined"
            size="small"
            onClick={onCancelEdit}
            disabled={loading}
          >
            Cancel
          </Button>
        )}

        <Button
          onClick={handleSubmit}
          variant={loading ? "outlined" : "contained"}
          color="primary"
          size="small"
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
          disabled={loading}
        >
          {loading && <CircularProgress size={"1em"} />}
          {mode === "add" ? "Create User" : "Save Changes"}
        </Button>
      </Box>
    </Paper>
  );
};

UsersPermissionForm.propTypes = {
  mode: PropTypes.oneOf(["add", "edit"]).isRequired,
  clientId: PropTypes.string.isRequired,
  initialUser: PropTypes.object,
  onSaved: PropTypes.func,
  onCancelEdit: PropTypes.func,
};

export default UsersPermissionForm;
