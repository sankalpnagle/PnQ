/* eslint-disable react-hooks/exhaustive-deps */
import PropTypes from "prop-types";
import { Box, Button, CircularProgress } from "@mui/material";
import CustomTextField from "../../../@core/CutsomTextField";
import { useEffect, useState } from "react";
import axiosInstance from "../../../../axiosConfig";
import toast from "react-hot-toast";
import { generatePassword } from "./common";
import AdminScreenTable from "./components/AdminScreensTable";
import DotsMobileStepper from "./components/stepper";
import YesOrNo from "../../../@core/YesOrNo";

const AddEditAdmin = ({ handleClose, fromWhere, row }) => {
  const [active, setActive] = useState("");
  const [userName, setUserName] = useState("");
  const [loginName, setLoginName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");

  // * update add states
  const [addUpdateLoading, setAddUpdateLoading] = useState(false);
  const [initialState, setInitialState] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  let totalSteps = 2;

  // * password auto generation
  useEffect(() => {
    if (userName && loginName && fromWhere === "Add") {
      const generatedPassword = generatePassword(userName, loginName);
      setPassword(generatedPassword);
    }
  }, [userName, loginName, fromWhere]);

  // * show the data of the user
  const fetchAdminDetails = async () => {
    if (row?.userType !== "US") return;
    try {
      const params = {
        loginName: row?.loginName,
        userType: "US",
      };
      const response = await axiosInstance.get(`/getUserData`, { params });

      const localAdminResponse = response.data.responseData.data.userInfo;
      setInitialState(response.data.responseData.data.permissions);
      setUserName(localAdminResponse.userName);
      setLoginName(localAdminResponse.loginName);
      setPassword(localAdminResponse.password);
      setEmail(localAdminResponse.email);
      setFullName(localAdminResponse.fullName);
      setActive(localAdminResponse.isActive);
    } catch (error) {
      toast.error("Something went wrong");
    }
  };
  useEffect(() => {
    if (fromWhere === "Edit") {
      fetchAdminDetails();
    }
  }, [fromWhere, row?.loginName]);

  const updateAdmin = async () => {
    try {
      setAddUpdateLoading(true);
      const requestData = {
        userType: "US",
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
      const response = await axiosInstance.post(`/updateUser`, requestData);
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        fetchAdminDetails();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setAddUpdateLoading(false);
    }
  };

  return (
    <Box>
      {activeStep === 0 ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {" "}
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
            placeholder={"Login Name"}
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
      ) : (
        <AdminScreenTable
          initialState={initialState}
          row={row}
          fetchData={fetchAdminDetails}
        />
      )}

      <Box
        sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <DotsMobileStepper
          steps={totalSteps}
          activeStep={activeStep}
          setActiveStep={setActiveStep}
        />
      </Box>
      {activeStep !== 1 && (
        <Box sx={{ mt: 0.5, display: "flex", justifyContent: "end", gap: 1 }}>
          <Button size="small" variant="outlined" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            size="small"
            variant={addUpdateLoading ? "outlined" : "contained"}
            onClick={updateAdmin}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {addUpdateLoading && <CircularProgress size={"1em"} />}
            Save
          </Button>
        </Box>
      )}
    </Box>
  );
};

AddEditAdmin.propTypes = {
  handleClose: PropTypes.func.isRequired,
  activeTab: PropTypes.number.isRequired,
  fromWhere: PropTypes.string.isRequired,
  row: PropTypes.object.isRequired,
};
export default AddEditAdmin;
