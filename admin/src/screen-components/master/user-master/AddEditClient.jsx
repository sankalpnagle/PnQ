import PropTypes from "prop-types";
import { Box, Button, CircularProgress, Divider } from "@mui/material";
import CustomTextField from "../../../@core/CutsomTextField";
import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { generatePassword } from "./common";
import DotsMobileStepper from "./components/stepper";
import YesOrNo from "../../../@core/YesOrNo";
import ClientScreenTable from "./components/ClientScreenTableNew";
import AddClients from "./components/AddClientsNew";
import { getUserData, updateUser } from "../../../api/masters/userMaster";
import Selection from "./components/Selection";

const AddEditClient = ({ handleClose, fromWhere, row, open }) => {
  const [active, setActive] = useState("");
  const [userName, setUserName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");

  // * stepper
  const [activeStep, setActiveStep] = useState(0);
  let totalSteps = 4;

  // * add update States
  const [initialState, setInitialState] = useState(null);
  const [addUpdateLoading, setAddUpdateLoading] = useState(false);
  const [modifiedClients, setModifiedClients] = useState([]);

  // * password auto generation
  useEffect(() => {
    if (fromWhere === "Add" && userName && loginName) {
      const generatedPassword = generatePassword(userName, loginName);
      setPassword(generatedPassword);
    }
  }, [userName, loginName, fromWhere]);

  // * reset form when modal opens/closes - but preserve password in Add mode
  useEffect(() => {
    if (!open && fromWhere === "Add") {
      setActive("");
      setUserName("");
      setLoginName("");
      setEmail("");
      setFullName("");
      // Don't reset password in Add mode - let it generate automatically
    } else if (!open && fromWhere === "Edit") {
      setActive("");
      setUserName("");
      setLoginName("");
      setPassword("");
      setEmail("");
      setFullName("");
    }
  }, [open, fromWhere]);

  // * show the data of the user
  const fetchAdminDetails = useCallback(async () => {
    if (row?.userType !== "CL") return;
    try {
      const params = {
        loginName: row?.loginName,
        userType: "CL",
      };
      const response = await getUserData(params);

      const localClientResponse = response.userInfo;

      setInitialState(response.permissions);
      setUserName(localClientResponse.userName);
      setLoginName(localClientResponse.loginName);
      setPassword(localClientResponse.password);
      setEmail(localClientResponse.email);
      setFullName(localClientResponse.fullName);
      setActive(localClientResponse.isActive);
    } catch (error) {
      toast.error("Something went wrongs");
    }
  }, [row?.userType, row?.loginName]);

  useEffect(() => {
    if (fromWhere === "Edit" && row?.loginName) {
      fetchAdminDetails();
    }
  }, [fromWhere, fetchAdminDetails, row?.loginName]);

  const updateClient = async () => {
    try {
      setAddUpdateLoading(true);
      const requestData = {
        userType: "CL",
        loginName: row?.loginName,
      };

      if (initialState.userName !== userName) requestData.userName = userName;
      if (initialState.loginName !== loginName)
        requestData.loginName = loginName;
      if (initialState.password !== password) requestData.password = password;
      if (initialState.email !== email) requestData.email = email;
      if (initialState.fullName !== fullName) requestData.fullName = fullName;
      if (initialState.isActive !== active) requestData.isActive = active;

      if (!Object.keys(requestData).length) {
        toast.error("No modified data.");
        return;
      }
      const response = await updateUser(requestData);
      if (response.statusCode === 1) {
        toast.success(response.message);
        fetchAdminDetails();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setAddUpdateLoading(false);
    }
  };

  const sendModifiedClients = async () => {
    try {
      setAddUpdateLoading(true);
      const modifiedData = modifiedClients.map((client) => ({
        clientId: client.id,
        clientName: client.clientName,
        sortOrder: client.sortOrder,
        isActive: client.active ? "Y" : "N",
      }));
      const requestData = {
        loginName: row?.loginName,
        userType: "CL",
        clientPermission: modifiedData,
      };
      const response = await updateUser(requestData);
      if (response.statusCode === 1) {
        toast.success(response.message);
        fetchAdminDetails();
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setAddUpdateLoading(false);
    }
  };

  return (
    <>
      <Box>
        <DotsMobileStepper
          activeStep={activeStep}
          setActiveStep={setActiveStep}
          steps={totalSteps}
        />
        {activeStep === 0 ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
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
              isDisabled={fromWhere === "Edit"}
              isMediumSize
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
        ) : activeStep === 1 ? (
          <AddClients
            row={row}
            modifiedClients={modifiedClients}
            setModifiedClients={setModifiedClients}
            initialState={initialState}
            open={open}
          />
        ) : activeStep === 2 ? (
          <ClientScreenTable
            initialState={initialState}
            fetchData={fetchAdminDetails}
            row={row}
          />
        ) : (
          <Selection
            initialState={initialState}
            row={row}
            fetchAdminDetails={fetchAdminDetails}
          />
        )}
      </Box>

      <Divider />
      <Box
        mt={2}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "end",
          gap: 1,
        }}
      >
        {![2, 3].includes(activeStep) && (
          <>
            <Button
              onClick={handleClose}
              variant="outlined"
              sx={{ ml: 2 }}
              size="small"
            >
              Cancel
            </Button>

            <Button
              onClick={
                (activeStep === 0 && updateClient) ||
                (activeStep === 1 && sendModifiedClients)
              }
              variant={addUpdateLoading ? "outlined" : "contained"}
              color="primary"
              size="small"
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              {addUpdateLoading && <CircularProgress size="1em" />}
              Save
            </Button>
          </>
        )}
      </Box>
    </>
  );
};
AddEditClient.propTypes = {
  handleClose: PropTypes.func.isRequired,
  fromWhere: PropTypes.string.isRequired,
  row: PropTypes.object.isRequired,
  open: PropTypes.bool,
};
export default AddEditClient;
