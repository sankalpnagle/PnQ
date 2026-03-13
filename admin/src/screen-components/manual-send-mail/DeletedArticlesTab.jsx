import {
  Alert,
  Box,
  Button,
  IconButton,
  Snackbar,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { alpha } from "@mui/material/styles";
import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { deleteClustered } from "../../api/manualSendMail/manualSendMail";
import SelectBox from "./SelectBox";
import useClients from "./actions/useClients";

const MAX_FIELDS = 20;

const DeletedArticlesTab = () => {
  const theme = useTheme();
  const [showSubmitAlert, setShowSubmitAlert] = useState(false);
  const [showMaxFieldsAlert, setShowMaxFieldsAlert] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [textFields, setTextFields] = useState([{ id: 1, value: "" }]);
  const [clientDetails, setClientDetails] = useState({
    clientId: "",
    clientName: "",
  });
  const { data: clientData, loading: clientLoading } = useClients();

  console.log;

  const filterInteger = (value) => value.replace(/[^0-9]/g, "");

  const handleSubmit = useCallback(async () => {
    if (!clientDetails.clientId) {
      toast.error("Please select a client before submitting");
      return;
    }

    const fieldValues = textFields
      .map((field) => field.value)
      .filter((value) => value !== "");

    if (fieldValues.length === 0) {
      toast.error("Please add at least one article ID");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        clientId: clientDetails.clientId,
        articleIds: fieldValues,
      };
      const response = await deleteClustered(payload);
      toast.success("Deleted articles submitted successfully");
      setShowSubmitAlert(true);
      setTextFields([{ id: 1, value: "" }]);
    } catch (error) {
      console.error("Error submitting deleted articles:", error);
      let errorMessage = "Failed to submit deleted articles";

      if (
        error.message &&
        error.message.includes("Cannot connect to job server")
      ) {
        errorMessage = error.message;
      } else if (
        error.code === "ERR_NETWORK" ||
        error.message === "Network Error"
      ) {
        errorMessage =
          "Cannot connect to server. Please check if the job server is running.";
      } else if (error.response?.status === 404) {
        errorMessage =
          "Endpoint not found. Please check if the endpoint exists on the server.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, [textFields, clientDetails]);

  const deletedTabExtraActions = useMemo(
    () => [
      {
        label: isSubmitting ? "Submitting..." : "Submit",
        tooltip: "Submit deleted article details",
        variant: "contained",
        size: "large",
        onClick: handleSubmit,
        disabled: isSubmitting,
      },
    ],
    [isSubmitting, handleSubmit]
  );

  const handleTextFieldChange = (id, value) => {
    if (value.includes(",")) {
      const ids = value
        .split(",")
        .map((idValue) => filterInteger(idValue.trim()))
        .filter((idValue) => idValue !== "");

      if (ids.length > 1) {
        setTextFields((prev) => {
          const fieldIndex = prev.findIndex((field) => field.id === id);
          const maxId = Math.max(...prev.map((f) => f.id));

          const updated = prev.map((field, index) =>
            index === fieldIndex ? { ...field, value: ids[0] } : field
          );

          const currentFieldCount = updated.length;
          const remainingSlots = MAX_FIELDS - currentFieldCount;
          const idsToAdd = ids.slice(1).slice(0, remainingSlots);

          const newFields = idsToAdd.map((idValue, idx) => ({
            id: maxId + idx + 1,
            value: idValue,
          }));

          updated.splice(fieldIndex + 1, 0, ...newFields);

          if (ids.length - 1 > remainingSlots) {
            setShowMaxFieldsAlert(true);
          }

          if (
            updated[updated.length - 1]?.value !== "" &&
            updated.length < MAX_FIELDS
          ) {
            updated.push({
              id: maxId + newFields.length + 1,
              value: "",
            });
          }

          return updated;
        });
        return;
      }
    }

    const filteredValue = filterInteger(value);
    setTextFields((prev) => {
      const updated = prev.map((field) =>
        field.id === id ? { ...field, value: filteredValue } : field
      );
      const currentField = updated.find((field) => field.id === id);
      if (currentField && currentField.value !== "") {
        const hasNextEmptyField = updated.some(
          (field, index) =>
            index > updated.findIndex((f) => f.id === id) && field.value === ""
        );
        if (!hasNextEmptyField && updated.length < MAX_FIELDS) {
          const maxId = Math.max(...updated.map((f) => f.id));
          updated.push({ id: maxId + 1, value: "" });
        } else if (updated.length >= MAX_FIELDS) {
          setShowMaxFieldsAlert(true);
        }
      }
      return updated;
    });
  };

  const handleRemoveField = (id) => {
    if (textFields.length > 1) {
      setTextFields((prev) => prev.filter((field) => field.id !== id));
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 620,
            borderRadius: 3,
            p: 4,
            bgcolor: alpha(
              theme.palette.primary.main,
              theme.palette.mode === "light" ? 0.08 : 0.18
            ),
            border: `1px solid ${theme.palette.primary.main}`,
            boxShadow: theme.shadows[4],
          }}
        >
          <Typography color="primary" fontWeight={600} mb={1}>
            Deleted articles action
          </Typography>
          <Typography color="text.secondary" mb={3}>
            Add article IDs as integers only (max {MAX_FIELDS} fields). You can
            paste comma-separated integer IDs and they will be split into
            separate fields automatically.
          </Typography>
          <Box mb={1} display="flex" justifyContent="center">
            <SelectBox
              clientDetails={clientDetails}
              setClientDetails={setClientDetails}
              clientLoading={clientLoading}
              clientData={clientData || []}
            />
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 3 }}>
            {textFields.map((field, index) => (
              <Box
                key={field.id}
                sx={{
                  display: "flex",
                  gap: 1,
                  alignItems: "flex-start",
                }}
              >
                <TextField
                  fullWidth
                  type="text"
                  inputMode="numeric"
                  value={field.value}
                  onChange={(e) =>
                    handleTextFieldChange(field.id, e.target.value)
                  }
                  placeholder={`Field ${
                    index + 1
                  } - Enter article ID (numbers only)...`}
                  sx={{
                    bgcolor: theme.palette.background.paper,
                    borderRadius: 2,
                    "& .MuiOutlinedInput-root": { borderRadius: 2 },
                  }}
                />
                {textFields.length > 1 && (
                  <IconButton
                    onClick={() => handleRemoveField(field.id)}
                    color="error"
                    sx={{ mt: 0.5 }}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            ))}
          </Box>
          <Box display="flex" justifyContent="flex-end" gap={1}>
            {deletedTabExtraActions.map(
              (
                {
                  label,
                  tooltip,
                  icon,
                  variant = "contained",
                  size = "medium",
                  disabled,
                  onClick,
                },
                idx
              ) => (
                <Button
                  key={label || idx}
                  startIcon={icon}
                  variant={variant}
                  size={size}
                  disabled={disabled}
                  onClick={onClick}
                  title={tooltip}
                >
                  {label}
                </Button>
              )
            )}
          </Box>
        </Box>
      </Box>
      <Snackbar
        open={showSubmitAlert}
        autoHideDuration={2000}
        onClose={() => setShowSubmitAlert(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          onClose={() => setShowSubmitAlert(false)}
          variant="filled"
        >
          Deleted articles submitted successfully
        </Alert>
      </Snackbar>
      <Snackbar
        open={showMaxFieldsAlert}
        autoHideDuration={3000}
        onClose={() => setShowMaxFieldsAlert(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="warning"
          onClose={() => setShowMaxFieldsAlert(false)}
          variant="filled"
        >
          Maximum {MAX_FIELDS} fields allowed
        </Alert>
      </Snackbar>
    </>
  );
};

export default DeletedArticlesTab;
