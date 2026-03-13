/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useState, useRef, Fragment } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import { useGridApiRef } from "@mui/x-data-grid";
import { green, orange } from "@mui/material/colors";
import toast from "react-hot-toast";
import { parseISO } from "date-fns";
import PropTypes from "prop-types";
import EmailDetailsAddModal from "./EmailDetailsAddModal";
import DeleteConfirmationDialog from "../../../@core/DeleteConfirmationDialog";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import {
  emailDetails,
  removeClientEmails,
  updateEmailDetails,
} from "../../../api/clientmaster/emailDetails";
import BaseChip from "../../../@core/MUI-Core/BaseChip";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import BaseStepper from "../../../@core/MUI-Core/BaseStepper";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import getSubscriptionAlert from "../../../utils/getSubscriptionAlert";

const EmailDetails = ({ clientId, setSelectedMainTab, subscriptionEndDate }) => {
  const subscriptionAlert = getSubscriptionAlert(subscriptionEndDate);
  const [data, setData] = useState([]);

  const [loading, setLoading] = useState(false);
  const apiRef = useGridApiRef();
  const [addOpen, setAddOpen] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  // * GET DATA
  const fetchEmailDetails = async () => {
    try {
      setLoading(true);

      const response = await emailDetails(clientId);
      console.log("response", response);

      setData(response.data.responseData.data || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchEmailDetails();
  }, []);

  const rows = data.map((item, index) => ({
    id: index,
    serialNumber: item.serialNumber,
    email: item.email,
    name: item.name || "",
    phone: item.phone || "",
    designation: item.designation || "",
    startDate: formatMediaDate(item.startDate, "print"),
    endDate: formatMediaDate(item.endDate, "print"),
    sortOrder: item.sortOrder,
    active: item.isActive,
  }));

  const columns = [
    {
      field: "email",
      headerName: "Email",
      editable: true,
      width: 250,
    },
    {
      field: "name",
      headerName: "Name",
      editable: true,
    },
    {
      field: "phone",
      headerName: "Phone",
      editable: true,
      width: 150,
    },
    {
      field: "designation",
      headerName: "Designation",
      editable: true,
    },
    {
      field: "startDate",
      headerName: "Start Date",
      editable: true,
      renderCell: (params) => {
        const dateString = params?.row?.startDate;
        const date =
          typeof dateString === "string" ? parseISO(dateString) : null;
        return (
          <span>{date ? formatMediaDate(date, "print") : "Invalid Date"}</span>
        );
      },
    },
    {
      field: "endDate",
      headerName: "End Date",
      editable: true,
      renderCell: (params) => {
        const dateString = params?.row?.endDate;
        const date =
          typeof dateString === "string" ? parseISO(dateString) : null;
        return (
          <span>
            {date ? formatMediaDate(date, "yyyy-MM-dd") : "Invalid Date"}
          </span>
        );
      },
    },
    {
      field: "sortOrder",
      headerName: "Sort Order",
      editable: true,
    },
    {
      field: "active",
      headerName: "Active",
      width: 200,
      editable: true,
      renderCell: (params) => (
        <BaseChip
          label={params.value === "Y" ? "Active" : "Inactive"}
          color={params.value === "Y" ? "success" : "warning"}
          sx={{
            borderColor: params.value === "Y" ? green[500] : orange[500],
            color: params.value === "Y" ? green[700] : orange[700],
            backgroundColor: params.value === "Y" ? green[50] : orange[50],
          }}
        />
      ),
    },
  ];

  const [hasUnsavedRows, setHasUnsavedRows] = useState(false);
  const unsavedChangesRef = useRef({
    unsavedRows: {},
    rowsBeforeChange: {},
  });

  const processRowUpdate = useCallback((newRow, oldRow) => {
    const rowId = newRow.id;

    unsavedChangesRef.current.unsavedRows[rowId] = newRow;

    if (!unsavedChangesRef.current.rowsBeforeChange[rowId]) {
      unsavedChangesRef.current.rowsBeforeChange[rowId] = oldRow;
    }

    setHasUnsavedRows(true);

    return newRow;
  }, []);

  const changedRows = unsavedChangesRef.current.unsavedRows;
  const rowsBeforeChange = unsavedChangesRef.current.rowsBeforeChange;

  const handleSave = async () => {
    try {
      setUpdateLoading(true);
      const requestData = Object.keys(changedRows).map((rowId) => {
        const newRow = changedRows[rowId];
        const oldRow = rowsBeforeChange[rowId];
        const request_data = {
          serialNumber: newRow.serialNumber,
          updateType: "U",
        };

        if (oldRow.email !== newRow.email) {
          request_data.email = newRow.email;
        }
        if (oldRow.name !== newRow.name) {
          request_data.name = newRow.name;
        }
        if (oldRow.phone !== newRow.phone) {
          request_data.phone = newRow.phone;
        }
        if (oldRow.designation !== newRow.designation) {
          request_data.designation = newRow.designation;
        }
        if (oldRow.startDate !== newRow.startDate) {
          request_data.startDate = newRow.startDate;
        }
        if (oldRow.endDate !== newRow.endDate) {
          request_data.endDate = newRow.endDate;
        }

        if (oldRow.sortOrder !== newRow.sortOrder) {
          request_data.sortOrder = Number(newRow.sortOrder);
        }
        if (
          oldRow.active !== newRow.active &&
          typeof newRow.active === "string"
        ) {
          request_data.isActive = newRow.active.toUpperCase();
        }

        return request_data;
      });
      if (!requestData.length) {
        console.log("No changes detected");
        setSelectedMainTab("Company Basket");
        return;
      }
      const data = {
        clientId: clientId,
        emailDetails: requestData,
      };
      const response = await updateEmailDetails(data);
      if (response.data.processStatus.statusCode === 1) {
        unsavedChangesRef.current.unsavedRows = {};
        unsavedChangesRef.current.rowsBeforeChange = {};
        const success = "Email details updated successfully.";
        toast.success(success);
        fetchEmailDetails();
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      toast.error("Something went wrong.");
      console.log(error);
    } finally {
      setUpdateLoading(false);
    }
  };

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectionModal, setSelectionModal] = useState([]);
  const rowSelection = (newSelection) => {
    setSelectionModal(newSelection);
  };

  const handleRemoveEmails = async () => {
    const emails = selectionModal.reduce((acc, s) => {
      const row = rows.find((r) => r.id === s);
      if (row) acc.push(row.email);
      return acc;
    }, []);

    try {
      const response = await removeClientEmails(clientId, emails);
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.result.success[0]?.status);
        setSelectionModal([]);
        fetchEmailDetails();
        setDeleteOpen(false);
      }
    } catch (error) {
      toast.error("Error while removing emails");
    }
  };

  // * highlight edit rows
  const getRowClassName = (params) => {
    return unsavedChangesRef.current.unsavedRows[params.row.id]
      ? "highlight-row"
      : "";
  };

  const EditableInfoCard = ({ item, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [form, setForm] = useState(item);

    const handleChange = (field, value) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
      onSave?.(form);
      setIsEditing(false);
    };

    return (
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 1,
          p: 1,
          mb: 0.5,
          fontSize: "0.75rem",
        }}
      >
        {isEditing ? (
          <Grid container spacing={0.5}>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                label="Email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                label="Name"
                value={form.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                label="Phone"
                value={form.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                label="Designation"
                value={form.designation || ""}
                onChange={(e) => handleChange("designation", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                type="date"
                label="Start Date"
                InputLabelProps={{ shrink: true }}
                value={form.startDate?.substring(0, 10) || ""}
                onChange={(e) => handleChange("startDate", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                type="date"
                label="End Date"
                InputLabelProps={{ shrink: true }}
                value={form.endDate?.substring(0, 10) || ""}
                onChange={(e) => handleChange("endDate", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                type="number"
                label="Sort Order"
                value={form.sortOrder}
                onChange={(e) => handleChange("sortOrder", e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                size="small"
                fullWidth
                select
                label="Active"
                value={form.isActive}
                onChange={(e) => handleChange("isActive", e.target.value)}
              >
                <MenuItem value="Y">Yes</MenuItem>
                <MenuItem value="N">No</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" justifyContent="flex-end" gap={1}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => setIsEditing(false)}
                  startIcon={<CloseIcon />}
                >
                  Cancel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleSave}
                  startIcon={<SaveIcon />}
                >
                  Save
                </Button>
              </Box>
            </Grid>
          </Grid>
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 1.5,
              borderRadius: 2,
              bgcolor: "background.paper",
              boxShadow: 1,
              transition: "all 0.2s ease-in-out",
            }}
          >
            {/* Left Info */}
            <Grid container spacing={0.5} sx={{ flex: 1 }}>
              {/* <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">
                  #️⃣ {form.serialNumber ?? "N/A"}
                </Typography>
              </Grid> */}
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">
                  📧 {form.email ?? "N/A"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">👤 {form.name ?? "N/A"}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">
                  📱 {form.phone ?? "N/A"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">
                  💼 {form.designation ?? "N/A"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">
                  📅 {form.startDate?.slice(0, 10) ?? "N/A"} →{" "}
                  {form.endDate?.slice(0, 10) ?? "N/A"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body2">
                  🔢 {form.sortOrder ?? "N/A"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Chip
                  label={form.isActive === "Y" ? "Active" : "Inactive"}
                  size="small"
                  color={form.isActive === "Y" ? "success" : "default"}
                  sx={{ fontWeight: "bold" }}
                />
              </Grid>
            </Grid>

            {/* Edit Button */}
            <IconButton
              size="small"
              onClick={() => setIsEditing(true)}
              sx={{
                bgcolor: "primary.light",
                color: "primary.contrastText",
                "&:hover": { bgcolor: "primary.main" },
                ml: 2,
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Paper>
    );
  };
  const BatchComp = ({ index }) => <Typography>{index}</Typography>;
  const batch = [
    { label: "Batch", icon: <BatchComp index={1} /> },
    { label: "Batch", icon: <BatchComp index={2} /> },
  ];

  const [activeBatch, setActiveBatch] = useState(0);

  const batchWiseData = { 0: [...data] };
  return (
    <Fragment>
      <Divider sx={{ mb: 1 }} />
      {subscriptionAlert && (
        <Alert
          severity={subscriptionAlert.severity}
          icon={
            subscriptionAlert.severity === "error" ? (
              <ErrorOutlineIcon fontSize="small" />
            ) : (
              <WarningAmberIcon fontSize="small" />
            )
          }
          sx={{
            mb: 1,
            borderLeft: `4px solid ${subscriptionAlert.color}`,
            backgroundColor: subscriptionAlert.bg,
            "& .MuiAlert-icon": {
              color: subscriptionAlert.color,
            },
            "& .MuiAlert-message": {
              fontWeight: 600,
              fontSize: "0.85rem",
              color: subscriptionAlert.color,
            },
          }}
        >
          {subscriptionAlert.text}
        </Alert>
      )}
      <Typography
        component={"div"}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          border: "1px solid #ddd",
          p: 1,
          borderRadius: "3px",
          my: 0.5,
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          transition: "all 0.3s ease-in-out",
          "&:hover": {
            boxShadow: "0 6px 12px rgba(0, 0, 0, 0.2)",
            borderColor: "primary.main",
          },
        }}
      >
        <span>Edit Email Details.</span>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Button
            size="small"
            variant={updateLoading ? "outlined" : "contained"}
            onClick={handleSave}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {updateLoading && <CircularProgress size={"1em"} />}
            Save
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setAddOpen((prev) => !prev)}
          >
            Add
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </Button>
        </Box>
      </Typography>
      <Divider sx={{ my: 1 }} />
      <Box sx={{ display: "flex", gap: 2 }}>
        {/* Left side - stepper */}
        {/* <Box sx={{ minWidth: 200 }}>
          <BaseStepper
            steps={batch}
            activeStep={activeBatch}
            setActiveStep={setActiveBatch}
          />
        </Box> */}

        {/* Right side - cards */}
        {/* <Box sx={{ flex: 1 }}>
          {batchWiseData[activeBatch].map((item, idx) => (
            <EditableInfoCard key={idx} item={item} />
          ))}
        </Box> */}
      </Box>

      <Box sx={{ height: "80vh", width: "100%" }}>
        {/* wrapper */}

        <Typography variant="caption">*Double click to edit.</Typography>
        <BaseDataGrid
          apiRef={apiRef}
          rows={rows}
          columns={columns}
          loading={loading}
          density="compact"
          checkboxSelection
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={rowSelection}
          processRowUpdate={processRowUpdate}
          getRowClassName={getRowClassName}
          slots={{ toolbar: BaseToolbar }}
        />
      </Box>
      <EmailDetailsAddModal
        open={addOpen}
        handleClose={() => setAddOpen(false)}
        clientId={clientId}
        fetchMainData={fetchEmailDetails}
      />
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDelete={handleRemoveEmails}
      />
    </Fragment>
  );
};

EmailDetails.propTypes = {
  clientId: PropTypes.string.isRequired,
  setSelectedMainTab: PropTypes.func.isRequired,
  subscriptionEndDate: PropTypes.string,
};
export default EmailDetails;
