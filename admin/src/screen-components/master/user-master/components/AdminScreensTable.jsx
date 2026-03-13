import {
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  Table,
  TableBody,
  Checkbox,
  Switch,
  Box,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Fragment, useEffect, useState } from "react";
import axiosInstance from "../../../../../axiosConfig";
import toast from "react-hot-toast";
import { demo } from "./demo";
import ComponentSplitter from "../../../../@core/ComponentSplitter";
import Others from "./Others";

const AdminScreenTable = ({ initialState, row, fetchData }) => {
  const [screens, setScreens] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [buttonData, setButtonData] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [others, setOthers] = useState({});

  useEffect(() => {
    const fetchedPermissions = initialState?.screenPermissions?.flat() || [];
    const updatedPermissions = demo.map((screen) => {
      const fetchedScreen = fetchedPermissions.find(
        (fetched) => fetched.screenId === screen.screenId
      );

      if (!fetchedScreen) {
        return screen;
      }

      const updatedButtons = screen.buttons.map((button) => {
        const fetchedButton = fetchedScreen.buttons?.find(
          (b) => b.buttonId === button.buttonId
        );

        return fetchedButton
          ? { ...button, permission: fetchedButton.permission }
          : button;
      });

      return {
        ...screen,
        permission: fetchedScreen.permission,
        buttons: updatedButtons,
        others: fetchedScreen.others || {},
      };
    });

    setPermissions(updatedPermissions || []);
  }, [initialState]);

  // * update status
  const [screenUpdateId, setScreenUpdateId] = useState(null);

  const handleCheckboxChange = (e, selectedPermission) => {
    const localButtonData =
      permissions.find((i) => i.screenId === selectedPermission.screenId)
        ?.buttons || [];
    const localOthersData =
      permissions.find((i) => i.screenId === selectedPermission.screenId)
        ?.others || {};

    if (selectedRow?.screenId === selectedPermission.screenId) {
      setSelectedRow(null);
      setButtonData([]);
      setOthers({});
    } else {
      setSelectedRow(selectedPermission);
      setButtonData(localButtonData);
      setOthers(localOthersData);
    }
  };

  const handlePermissionChange = async (permission) => {
    const updatedPermission = {
      ...permission,
      permission: permission.permission,
    };

    const updatedPermissions = permissions.map((perm) =>
      perm.screenId === permission.screenId
        ? { ...perm, permission: updatedPermission.permission }
        : perm
    );

    setScreens(updatedPermissions);

    const payload = {
      loginName: row?.loginName,
      userType: "US",
      screenPermission: [
        {
          name: permission.screenName,
          screenId: permission.screenId,
          permission: !updatedPermission.permission,
        },
      ],
    };

    try {
      setScreenUpdateId(permission.screenId);
      const response = await axiosInstance.post(`/updateUser`, payload);
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        fetchData();
      }
    } catch (error) {
      toast.error("Failed to update screen permission");
      setScreens(permissions);
    } finally {
      setScreenUpdateId(null);
    }
  };

  const handleButtonPermissionChange = async (button) => {
    if (!selectedRow?.permission)
      return toast.error("Enable the screen permission first");

    const updatedButton = {
      ...button,
      permission: !button.permission,
    };

    const updatedButtonData = buttonData.map((btn) =>
      btn.buttonId === button.buttonId
        ? { ...btn, permission: updatedButton.permission }
        : btn
    );

    setButtonData(updatedButtonData);

    const payload = {
      loginName: row?.loginName,
      userType: "US",
      buttonPermission: [
        {
          screenId: selectedRow.screenId,
          name: button.buttonName,
          buttonId: button.buttonId,
          permission: !button.permission,
        },
      ],
    };

    try {
      const response = await axiosInstance.post(`/updateUser`, payload);
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        fetchData();
      } else {
        toast.error(response.data.processStatus.message);
      }
    } catch (error) {
      toast.error("Failed to update button permission");
      setButtonData(buttonData);
    }
  };

  return (
    <Fragment>
      <Typography variant="caption" textAlign="end">
        *Changes will be saved automatically.
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          justifyContent: "center",
        }}
      >
        <TableContainer
          sx={{ height: 400, overflowY: "scroll", borderRadius: "3px" }}
        >
          <Table size="small">
            <TableHead sx={{ position: "sticky", top: 0, zIndex: 1 }}>
              <TableRow>
                <TableCell sx={{ padding: "4px" }}>Select</TableCell>
                <TableCell sx={{ padding: "4px" }}>Screen</TableCell>
                <TableCell sx={{ padding: "4px" }}>Permission</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {permissions.map((permission, index) => (
                <TableRow key={index}>
                  <TableCell sx={{ padding: "4px" }}>
                    <Checkbox
                      checked={selectedRow?.screenId === permission.screenId}
                      onChange={(e) => handleCheckboxChange(e, permission)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell sx={{ padding: "4px" }}>
                    {permission?.screenName}
                  </TableCell>
                  <TableCell sx={{ padding: "4px" }}>
                    {screenUpdateId === permission.screenId ? (
                      <CircularProgress size={"1em"} />
                    ) : (
                      <Switch
                        checked={permission?.permission}
                        onChange={() => handlePermissionChange(permission)}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {/* second portion screen wise */}
        <Box
          width={"100%"}
          display="flex"
          flexDirection="column"
          sx={{ height: 400, overflowY: "scroll", borderRadius: "3px" }}
        >
          {!!buttonData.length && (
            <TableContainer>
              <Table size="small">
                <TableHead sx={{ position: "sticky", top: 0, zIndex: 1 }}>
                  <TableRow>
                    <TableCell sx={{ padding: "4px" }}>Button</TableCell>
                    <TableCell sx={{ padding: "4px" }}>Permission</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {buttonData.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ padding: "4px" }}>
                        {item.buttonName}
                      </TableCell>
                      <TableCell sx={{ padding: "4px" }}>
                        <Switch
                          checked={item.permission}
                          onChange={() => handleButtonPermissionChange(item)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
          {!!Object.keys(others).length && (
            <>
              {" "}
              <ComponentSplitter title="Other" />
              <Others data={others} />
            </>
          )}
        </Box>
      </Box>
    </Fragment>
  );
};

export default AdminScreenTable;
