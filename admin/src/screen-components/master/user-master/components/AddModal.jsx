import PropTypes from "prop-types";
import {
  Box,
  Button,
  Typography,
  Divider,
  CircularProgress,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import YesOrNo from "../../../../@core/YesOrNo";
import { useContext, useEffect, useState } from "react";
import CustomTextField from "../../../../@core/CutsomTextField";
import LoginNameValidator from "./LoginNameValidator";
import { ResearchContext } from "../../../../context/ContextProvider";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import { addUser } from "../../../../api/masters/userMaster";
import PersonIcon from "@mui/icons-material/Person";
import { snack } from "../../../../@core/providers/SnackProvider";
import useDropdowns from "../../../../hooks/useDropdowns";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import { generatePassword } from "../common";

const AddModal = ({ open, handleClose }) => {
  const { screenPermissions } = useContext(ResearchContext);
  const [userType, setUserType] = useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");

  // only for if user is cl
  const [selectedClients, setSelectedClients] = useState([]);

  // * add states
  const [loading, setLoading] = useState(false);

  // dropdown hook
  const { clientsArray } = useDropdowns();

  useEffect(() => {
    if (userName && loginName) {
      const generatedPassword = generatePassword(userName, loginName);
      setPassword(generatedPassword);
    }
  }, [userName, loginName]);

  const handleSave = async (event) => {
    event.preventDefault();

    let userTypeInShort = userType === "Admin" ? "US" : "CL";
    const newUser = {
      userType: userTypeInShort,
      userName,
      email,
      fullName,
      loginName,
      password,
    };

    if (userType === "Client" && selectedClients.length === 0) {
      snack.error("Please select at least one client.");
      return;
    }

    if (userType === "Client") {
      newUser.clientIds = selectedClients;
    }

    try {
      setLoading(true);
      const response = await addUser(newUser);
      if (response.statusCode === 1) {
        snack.success(response.message);
        setUserType("");
        setUserName("");
        setEmail("");
        setFullName("");
        setLoginName("");
        setPassword("");
        handleClose();
      }
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseSlideModal open={open} onClose={handleClose}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          id="add-modal-title"
          variant="h6"
          component="h2"
          fontSize={"1em"}
        >
          Add User <PersonIcon fontSize="1em" />
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        sx={{ display: "flex", flexDirection: "column", gap: 1 }}
        component={"form"}
        onSubmit={handleSave}
      >
        <YesOrNo
          mapValue={[screenPermissions?.SuperUser && "Admin", "Client"]}
          placeholder="UserType"
          value={userType}
          setValue={setUserType}
          required
        />

        <CustomTextField
          placeholder="User Name"
          value={userName}
          setValue={setUserName}
          type="text"
          isMediumSize
          isRequired
        />

        <CustomTextField
          placeholder="Email"
          value={email}
          setValue={setEmail}
          type="email"
          isMediumSize
        />

        <CustomTextField
          placeholder="Full Name"
          value={fullName}
          setValue={setFullName}
          type="text"
          isMediumSize
        />

        <LoginNameValidator loginName={loginName} setLoginName={setLoginName} />

        <CustomTextField
          placeholder="Password"
          value={password}
          setValue={setPassword}
          type="password"
          autoComplete="new-password"
          isMediumSize
          isRequired
        />
        {userType === "Client" && (
          <CustomMultiSelect
            title="select Clients"
            keyId="clientId"
            keyName="clientName"
            options={clientsArray}
            setSelectedItems={setSelectedClients}
            selectedItems={selectedClients}
            dropdownToggleWidth={"100%"}
            height={35}
            isRequired
          />
        )}

        <Divider sx={{ my: 1 }} />
        <Typography
          id="add-modal-description"
          sx={{ mt: 1, display: "flex", justifyContent: "end" }}
        >
          <Button
            onClick={handleClose}
            sx={{ mt: 0 }}
            size="small"
            variant="outlined"
          >
            Close
          </Button>
          <Button
            sx={{
              mt: 0,
              ml: 1,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
            size="small"
            type="submit"
            variant={loading ? "outlined" : "contained"}
          >
            {loading && <CircularProgress size={"1em"} />}
            Save
          </Button>
        </Typography>
      </Box>
    </BaseSlideModal>
  );
};

AddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
};

export default AddModal;
