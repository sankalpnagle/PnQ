import {
  Box,
  Typography,
  Button,
  Divider,
  TextField,
  CircularProgress,
  Switch,
  FormControlLabel,
  Chip,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Tooltip,
} from "@mui/material";
import {
  Add as AddIcon,
  AccessTime,
  Phone,
  Business,
  Person,
  CheckCircle,
  Cancel,
  WhatsApp,
} from "@mui/icons-material";
import { styled } from "@mui/system";
import PropTypes from "prop-types";
import { useEffect, useMemo, useRef, useState } from "react";
import CustomSingleSelect from "../../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import { timeSlots } from "../../../constants/dataArray";
import { getCompanies, getContacts, getSlots } from "./utils";
import useFetchMongoData from "../../../hooks/useFetchMongoData";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import { useQuery } from "@tanstack/react-query";
import {
  addWhatsAppSchedule,
  getWhatsAppScheduleByClientId,
  getUsersForClient,
  updateWhatsAppSchedule,
} from "../../../api/whatsappSchedule/whatsappSchedule";
import { snack } from "../../../@core/providers/SnackProvider";
import { useApiMutation } from "../../../hooks/useApiMutation";

// ─── Styled Helpers ──────────────────────────────────────────────────────────

const SectionCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: 12,
  border: `1px solid ${
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.08)"
      : "rgba(0,0,0,0.08)"
  }`,
  background:
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.03)"
      : "rgba(248,250,252,0.8)",
  boxShadow: "none",
}));

const SectionLabel = styled(Typography)(({ theme }) => ({
  fontSize: "0.72rem",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: theme.palette.primary.main,
  marginBottom: theme.spacing(1.5),
  display: "flex",
  alignItems: "center",
  gap: 6,
}));

const StyledToggle = styled(FormControlLabel)(() => ({
  margin: 0,
  "& .MuiFormControlLabel-label": {
    fontSize: "0.85rem",
    fontWeight: 500,
  },
}));

const SlotChip = styled(Chip)(({ theme, selected }) => ({
  fontSize: "0.78rem",
  height: 28,
  transition: "all 0.15s ease",
  ...(selected
    ? {
        backgroundColor: theme.palette.primary.main,
        color: "#fff",
        fontWeight: 600,
        "&:hover": { backgroundColor: theme.palette.primary.dark },
      }
    : {
        backgroundColor:
          theme.palette.mode === "dark"
            ? "rgba(255,255,255,0.06)"
            : "rgba(0,0,0,0.06)",
        "&:hover": {
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.12)"
              : "rgba(0,0,0,0.12)",
        },
      }),
}));

const ContactItem = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(0.75, 1.5),
  borderRadius: 8,
  background:
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.05)"
      : "rgba(0,0,0,0.04)",
  border: `1px solid ${
    theme.palette.mode === "dark"
      ? "rgba(255,255,255,0.06)"
      : "rgba(0,0,0,0.06)"
  }`,
}));

// ─── Component ───────────────────────────────────────────────────────────────

const AddEditModal = ({ open, handleClose, row, fromWhere, fetchMainData }) => {
  const isEdit = fromWhere === "Edit";

  // State
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [activeUser, setActiveUser] = useState(true); // boolean
  const [isPrint, setIsPrint] = useState(false); // boolean (root-level)
  const [isOnline, setIsOnline] = useState(false); // boolean (root-level)
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [contactInput, setContactInput] = useState("");

  const contactInputRef = useRef(null);

  // Remote data
  const { data: clientData } = useFetchMongoData(`/common/clientList`);
  const { data: companiesData } = useFetchMongoData(
    `/common/companyList?clientId=${isEdit ? row?.clientId : selectedClient}`
  );

  const clientArrayToMap = useMemo(
    () => clientData?.responseData?.data || [],
    [clientData]
  );

  const companiesArrayToMap = useMemo(
    () => companiesData?.responseData?.data?.result || [],
    [companiesData]
  );

  const { data: loginNames = [] } = useQuery({
    queryKey: ["usersForClient", selectedClient],
    queryFn: () => getUsersForClient(selectedClient),
    enabled: open && !!selectedClient,
  });

  const loginNamesMap = useMemo(
    () => (Array.isArray(loginNames) ? loginNames.map((i) => i.loginName) : []),
    [loginNames]
  );

  // ── Fetch fresh single record when editing ────────────────────────────────
  const {
    data: editData,
    isFetching: isFetchingRecord,
  } = useQuery({
    queryKey: ["whatsappScheduleByClient", row?.clientId],
    queryFn: () => getWhatsAppScheduleByClientId(row.clientId),
    enabled: isEdit && open && !!row?.clientId,
    // always refetch on open so data is never stale
    refetchOnMount: true,
    staleTime: 0,
  });

  const userIds = useMemo(
    () => editData?.whatsappConfig?.map((i) => i.userId) || [],
    [editData]
  );

  // Mutations
  const { mutate: addSchedule, isLoading: uploadLoading } = useApiMutation(
    addWhatsAppSchedule,
    {
      onSuccess: (message) => {
        snack.success(message);
        handleClose();
        fetchMainData?.();
      },
    }
  );

  const { mutate: updateSchedule, isLoading: updateLoading } = useApiMutation(
    updateWhatsAppSchedule,
    {
      onSuccess: (message) => {
        snack.success(message);
        handleClose();
        fetchMainData?.();
      },
    }
  );

  // ── Populate form when editing ─────────────────────────────────────────────
  useEffect(() => {
    // wait for the fresh record to arrive
    if (!isEdit || !editData) return;

    const currentUser = selectedUser || editData.whatsappConfig?.[0]?.userId || "";
    setSelectedUser(currentUser);

    const cfg = editData.whatsappConfig?.find((i) => i.userId === currentUser);
    if (!cfg) return;

    // root-level booleans
    setActiveUser(editData.isActive === true);
    setIsPrint(editData.isPrint === true);
    setIsOnline(editData.isOnline === true);

    // companies from companies array
    setSelectedCompanies(
      cfg.companies?.filter((c) => c.isActive).map((c) => c.companyId) || []
    );

    // slots
    setSelectedSlots(
      cfg.slots?.filter((s) => s.isActive).map((s) => s.time) || []
    );

    // contacts — store as strings for consistent comparison
    setSelectedContacts(
      cfg.contacts?.filter((c) => c.isActive).map((c) => String(c.contactNumber)) || []
    );
  }, [open, isEdit, editData, selectedUser]);

  // ── Reset when Add modal opens ─────────────────────────────────────────────
  useEffect(() => {
    if (open && !isEdit) {
      setSelectedClient("");
      setSelectedCompanies([]);
      setSelectedUser("");
      setActiveUser(true);
      setIsPrint(false);
      setIsOnline(false);
      setSelectedSlots([]);
      setSelectedContacts([]);
      setContactInput("");
    }
  }, [open, isEdit]);

  // ── Time-slot toggle ───────────────────────────────────────────────────────
  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  // ── Contact input handling ─────────────────────────────────────────────────
  const addContact = () => {
    const trimmed = contactInput.trim();
    if (!trimmed) return;
    if (!/^\d{10,15}$/.test(trimmed)) {
      snack.warning("Enter a valid phone number (10-15 digits)");
      return;
    }
    if (selectedContacts.includes(trimmed)) {
      snack.warning("Contact already added");
      return;
    }
    setSelectedContacts((prev) => [...prev, trimmed]);
    setContactInput("");
    contactInputRef.current?.focus();
  };

  const removeContact = (num) =>
    setSelectedContacts((prev) => prev.filter((c) => c !== num));

  // ── Submit (Edit) ──────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();

    const slotChanges = getSlots(row, selectedUser, selectedSlots);
    const companyChanges = getCompanies(row, selectedUser, selectedCompanies);
    const contactChanges = getContacts(row, selectedUser, selectedContacts);

    const cfg = row?.whatsappConfig?.find((i) => i.userId === selectedUser);

    const requestData = {
      clientId: row.clientId,
      userId: selectedUser,
    };

    // root-level flags: backend expects booleans for isActive/isPrint/isOnline on update
    if (row.isActive !== activeUser) requestData.isActive = activeUser ? "Y" : "N";
    if (row.isPrint !== isPrint) requestData.isPrint = isPrint ? "Y" : "N";
    if (row.isOnline !== isOnline) requestData.isOnline = isOnline ? "Y" : "N";
    if (companyChanges.length) requestData.companies = companyChanges;
    if (slotChanges.length) requestData.slots = slotChanges;
    if (contactChanges.length) requestData.contacts = contactChanges;

    updateSchedule(requestData);
  };

  // ── Submit (Add) ───────────────────────────────────────────────────────────
  const handleInsert = (e) => {
    e.preventDefault();
    if (
      !selectedClient ||
      !selectedUser ||
      !selectedCompanies.length ||
      !selectedSlots.length ||
      !selectedContacts.length
    ) {
      snack.warning("Please fill all required fields");
      return;
    }

    const requestData = {
      clientId: selectedClient,
      userId: selectedUser,
      isPrint: isPrint ? "Y" : "N",
      isOnline: isOnline ? "Y" : "N",
      companies: selectedCompanies.map((id) => ({ companyId: id, isActive: "Y" })),
      slots: selectedSlots.map((t) => ({ time: t, isActive: "Y" })),
      contacts: selectedContacts.map((n) => ({
        contactNumber: String(n),  // API expects string
        isActive: "Y",
      })),
    };

    addSchedule(requestData);
  };

  const isLoading = uploadLoading || updateLoading;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title={`${fromWhere} WhatsApp Schedule`}
      showCloseIcon
      size="sm"
    >
      {/* Loading skeleton while fetching single record */}
      {isEdit && isFetchingRecord ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            py: 6,
          }}
        >
          <CircularProgress size={36} />
          <Typography variant="body2" color="text.secondary">
            Loading schedule details…
          </Typography>
        </Box>
      ) : (
        <Box
          component="form"
          onSubmit={isEdit ? handleSubmit : handleInsert}
          sx={{ display: "flex", flexDirection: "column", gap: 2, pb: 1 }}
        >
        {/* ── Client / User ──────────────────────────────────────────────── */}
        <SectionCard elevation={0}>
          <SectionLabel>
            <Person fontSize="small" />
            Client &amp; User
          </SectionLabel>
          <Stack spacing={1.5}>
            {isEdit ? (
              <TextField
                fullWidth
                label="Client"
                value={editData?.clientName || ""}
                size="small"
                InputProps={{ readOnly: true, style: { fontSize: "0.88rem" } }}
              />
            ) : (
              <CustomSingleSelect
                dropdownToggleWidth="100%"
                dropdownWidth="100%"
                keyId="clientId"
                keyName="clientName"
                options={clientArrayToMap}
                selectedItem={selectedClient}
                setSelectedItem={setSelectedClient}
                title="Client *"
                height={36}
                isRequired
              />
            )}

            {/* User select */}
            <TextField
              select
              fullWidth
              size="small"
              label={isEdit ? "User" : "User *"}
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              required={!isEdit}
              SelectProps={{ native: true }}
              InputProps={{ style: { fontSize: "0.88rem" } }}
            >
              <option value="">— Select User —</option>
              {(isEdit ? userIds : loginNamesMap).map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </TextField>
          </Stack>
        </SectionCard>

        {/* ── Toggles ────────────────────────────────────────────────────── */}
        <SectionCard elevation={0}>
          <SectionLabel>
            <CheckCircle fontSize="small" />
            Flags
          </SectionLabel>
          <Stack direction="row" spacing={3} flexWrap="wrap">
            {isEdit && (
              <StyledToggle
                control={
                  <Switch
                    checked={activeUser}
                    onChange={(e) => setActiveUser(e.target.checked)}
                    size="small"
                    color="success"
                  />
                }
                label="Active"
              />
            )}
            <StyledToggle
              control={
                <Switch
                  checked={isPrint}
                  onChange={(e) => setIsPrint(e.target.checked)}
                  size="small"
                  color="primary"
                />
              }
              label="Print"
            />
            <StyledToggle
              control={
                <Switch
                  checked={isOnline}
                  onChange={(e) => setIsOnline(e.target.checked)}
                  size="small"
                  color="secondary"
                />
              }
              label="Online"
            />
          </Stack>
        </SectionCard>

        {/* ── Companies ──────────────────────────────────────────────────── */}
        <SectionCard elevation={0}>
          <SectionLabel>
            <Business fontSize="small" />
            Companies
          </SectionLabel>
          <CustomMultiSelect
            dropdownToggleWidth="100%"
            dropdownWidth={355}
            keyId="companyId"
            keyName="companyName"
            options={companiesArrayToMap}
            selectedItems={selectedCompanies}
            setSelectedItems={setSelectedCompanies}
            title={`Companies${!isEdit ? " *" : ""}`}
            height={36}
            isRequired={!isEdit}
          />
        </SectionCard>

        {/* ── Time Slots ─────────────────────────────────────────────────── */}
        <SectionCard elevation={0}>
          <SectionLabel>
            <AccessTime fontSize="small" />
            Time Slots{" "}
            <Typography
              component="span"
              sx={{ fontSize: "0.7rem", color: "text.secondary", ml: 0.5 }}
            >
              ({selectedSlots.length} selected)
            </Typography>
          </SectionLabel>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.75,
              maxHeight: 140,
              overflowY: "auto",
              pr: 0.5,
            }}
          >
            {timeSlots.map((slot) => {
              const isSelected = selectedSlots.includes(slot);
              return (
                <SlotChip
                  key={slot}
                  label={slot}
                  selected={isSelected ? 1 : 0}
                  onClick={() => toggleSlot(slot)}
                  clickable
                />
              );
            })}
          </Box>
        </SectionCard>

        {/* ── Contacts ───────────────────────────────────────────────────── */}
        <SectionCard elevation={0}>
          <SectionLabel>
            <Phone fontSize="small" />
            Contacts{" "}
            <Typography
              component="span"
              sx={{ fontSize: "0.7rem", color: "text.secondary", ml: 0.5 }}
            >
              ({selectedContacts.length})
            </Typography>
          </SectionLabel>

          {/* Input row */}
          <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
            <TextField
              inputRef={contactInputRef}
              fullWidth
              size="small"
              label="Phone Number"
              placeholder="e.g. 9823706814"
              value={contactInput}
              onChange={(e) => setContactInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addContact();
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <WhatsApp
                      sx={{ fontSize: 16, color: "success.main" }}
                    />
                  </InputAdornment>
                ),
                style: { fontSize: "0.88rem" },
              }}
            />
            <Tooltip title="Add contact">
              <span>
                <IconButton
                  onClick={addContact}
                  size="small"
                  color="primary"
                  sx={{
                    border: "1px solid",
                    borderColor: "primary.main",
                    borderRadius: 2,
                    width: 36,
                    height: 36,
                  }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>

          {/* Contact list */}
          {selectedContacts.length === 0 ? (
            <Typography
              variant="body2"
              color="text.disabled"
              sx={{ textAlign: "center", py: 1, fontSize: "0.8rem" }}
            >
              No contacts added yet
            </Typography>
          ) : (
            <Stack spacing={0.75} sx={{ maxHeight: 160, overflowY: "auto" }}>
              {selectedContacts.map((num) => (
                <ContactItem key={num}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <WhatsApp sx={{ fontSize: 15, color: "success.main" }} />
                    <Typography sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                      {num}
                    </Typography>
                  </Box>
                  <Tooltip title="Remove">
                    <IconButton
                      size="small"
                      onClick={() => removeContact(num)}
                      sx={{ color: "error.main", p: 0.3 }}
                    >
                      <Cancel sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </ContactItem>
              ))}
            </Stack>
          )}
        </SectionCard>

        {/* ── Actions ────────────────────────────────────────────────────── */}
        <Divider />
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            size="small"
            type="submit"
            disabled={isLoading}
            startIcon={
              isLoading ? <CircularProgress size={14} color="inherit" /> : null
            }
            sx={{ minWidth: 90 }}
          >
            {isLoading ? "Saving…" : "Save"}
          </Button>
        </Box>
        </Box>
      )}
    </BaseSlideModal>
  );
};

AddEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.object,
  fromWhere: PropTypes.string,
  fetchMainData: PropTypes.func,
};

export default AddEditModal;
