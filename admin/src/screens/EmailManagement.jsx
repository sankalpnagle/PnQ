import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Grid,
    TextField,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    InputAdornment,
    Tooltip,
    Chip,
    Stack,
    Paper,
    Divider,
    Alert,
    IconButton,
} from "@mui/material";
import {
    Search as SearchIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Refresh as RefreshIcon,
} from "@mui/icons-material";
import usePermissions from "../hooks/usePermissions";
import toast from "react-hot-toast";
import EmailCard from "../screen-components/email-management/EmailCard";
import { motion, AnimatePresence } from "motion/react";

const MOCK_EMAILS = [
    // Company Roles
    { id: 1, email: "manager@company.com" },
    { id: 2, email: "accounts@company.com" },
    { id: 3, email: "support@company.com" },
    { id: 4, email: "hr@company.com" },
    { id: 5, email: "info@company.com" },
    { id: 6, email: "sales@company.com" },
    { id: 7, email: "admin@company.com" },
    { id: 8, email: "contact@company.com" },
    { id: 9, email: "operations@company.com" },
    { id: 10, email: "finance@company.com" },

    // Tech Team
    { id: 11, email: "developer@techcorp.io" },
    { id: 12, email: "engineer@techcorp.io" },
    { id: 13, email: "devops@techcorp.io" },
    { id: 14, email: "qa@techcorp.io" },
    { id: 15, email: "productmanager@techcorp.io" },
    { id: 16, email: "designer@techcorp.io" },
    { id: 17, email: "architect@techcorp.io" },
    { id: 18, email: "security@techcorp.io" },
    { id: 19, email: "datascience@techcorp.io" },
    { id: 20, email: "backend@techcorp.io" },

    // Marketing & Sales
    { id: 21, email: "marketing@brandstudio.com" },
    { id: 22, email: "campaigns@brandstudio.com" },
    { id: 23, email: "seo@brandstudio.com" },
    { id: 24, email: "social@brandstudio.com" },
    { id: 25, email: "content@brandstudio.com" },
    { id: 26, email: "saleslead@brandstudio.com" },
    { id: 27, email: "account.manager@brandstudio.com" },
    { id: 28, email: "business.dev@brandstudio.com" },
    { id: 29, email: "partnership@brandstudio.com" },
    { id: 30, email: "outreach@brandstudio.com" },

    // Customer Service
    { id: 31, email: "customer.care@service.org" },
    { id: 32, email: "helpdesk@service.org" },
    { id: 33, email: "ticketing@service.org" },
    { id: 34, email: "feedback@service.org" },
    { id: 35, email: "complaints@service.org" },
    { id: 36, email: "escalations@service.org" },
    { id: 37, email: "support.team@service.org" },
    { id: 38, email: "chat.support@service.org" },
    { id: 39, email: "billing.support@service.org" },
    { id: 40, email: "technical.support@service.org" },

    // HR & Recruitment
    { id: 41, email: "recruitment@people.io" },
    { id: 42, email: "hiring@people.io" },
    { id: 43, email: "careers@people.io" },
    { id: 44, email: "talent@people.io" },
    { id: 45, email: "interviews@people.io" },
    { id: 46, email: "onboarding@people.io" },
    { id: 47, email: "payroll@people.io" },
    { id: 48, email: "benefits@people.io" },
    { id: 49, email: "training@people.io" },
    { id: 50, email: "development@people.io" },

    // Finance & Accounting
    { id: 51, email: "accounting@finance.net" },
    { id: 52, email: "invoices@finance.net" },
    { id: 53, email: "payments@finance.net" },
    { id: 54, email: "audits@finance.net" },
    { id: 55, email: "tax@finance.net" },
    { id: 56, email: "compliance@finance.net" },
    { id: 57, email: "banking@finance.net" },
    { id: 58, email: "treasury@finance.net" },
    { id: 59, email: "budgets@finance.net" },
    { id: 60, email: "controller@finance.net" },

    // Operations & Logistics
    { id: 61, email: "logistics@supply.co" },
    { id: 62, email: "warehouse@supply.co" },
    { id: 63, email: "shipping@supply.co" },
    { id: 64, email: "inventory@supply.co" },
    { id: 65, email: "procurement@supply.co" },
    { id: 66, email: "vendors@supply.co" },
    { id: 67, email: "production@supply.co" },
    { id: 68, email: "quality@supply.co" },
    { id: 69, email: "dispatch@supply.co" },
    { id: 70, email: "tracking@supply.co" },

    // Legal & Compliance
    { id: 71, email: "legal@lawfirm.com" },
    { id: 72, email: "contracts@lawfirm.com" },
    { id: 73, email: "compliance@lawfirm.com" },
    { id: 74, email: "privacy@lawfirm.com" },
    { id: 75, email: "risk@lawfirm.com" },
    { id: 76, email: "disputes@lawfirm.com" },
    { id: 77, email: "governance@lawfirm.com" },
    { id: 78, email: "licensing@lawfirm.com" },
    { id: 79, email: "litigation@lawfirm.com" },
    { id: 80, email: "corporate@lawfirm.com" },

    // Research & Development
    { id: 81, email: "research@innovation.lab" },
    { id: 82, email: "development@innovation.lab" },
    { id: 83, email: "testing@innovation.lab" },
    { id: 84, email: "experiments@innovation.lab" },
    { id: 85, email: "labs@innovation.lab" },
    { id: 86, email: "patents@innovation.lab" },
    { id: 87, email: "publications@innovation.lab" },
    { id: 88, email: "collaboration@innovation.lab" },
    { id: 89, email: "prototype@innovation.lab" },
    { id: 90, email: "science@innovation.lab" },

    // General & Others
    { id: 91, email: "general.inquiry@mail.com" },
    { id: 92, email: "webmaster@website.org" },
    { id: 93, email: "newsletter@media.net" },
    { id: 94, email: "press@news.com" },
    { id: 95, email: "media@relations.io" },
    { id: 96, email: "sponsorships@events.co" },
    { id: 97, email: "partnerships@business.com" },
    { id: 98, email: "investor.relations@finance.org" },
    { id: 99, email: "sustainability@green.io" },
    { id: 100, email: "csr@foundation.org" },
    { id: 101, email: "grants@nonprofit.net" },
    { id: 102, email: "donations@charity.org" },
    { id: 103, email: "volunteering@community.io" },
    { id: 104, email: "events@experience.com" },
    { id: 105, email: "conferences@summit.org" },
];

const EmailManagement = () => {
    // Permission Hook
    const { buttonsPermission } = usePermissions("EmailManagement");

    // State
    const [emails, setEmails] = useState(MOCK_EMAILS);
    const [searchTerm, setSearchTerm] = useState("");
    const [openDialog, setOpenDialog] = useState(false);
    const [currentEmail, setCurrentEmail] = useState({ id: null, email: "" });
    const [isEditing, setIsEditing] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [showBulkDelete, setShowBulkDelete] = useState(false);
    const [isSelectingMode, setIsSelectingMode] = useState(false);

    // Bulk Edit State
    const [showBulkEdit, setShowBulkEdit] = useState(false);
    const [bulkEditDomain, setBulkEditDomain] = useState("");

    // Filtered Emails
    const filteredEmails = emails.filter((item) =>
        item.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Handlers
    // ... (keep existing)

    const confirmBulkEdit = () => {
        setEmails((prev) =>
            prev.map((e) => {
                if (selectedIds.has(e.id)) {
                    const localPart = e.email.split("@")[0];
                    return { ...e, email: `${localPart}${bulkEditDomain}` };
                }
                return e;
            })
        );
        toast.success(`Updated ${selectedIds.size} email(s) successfully`);
        setSelectedIds(new Set());
        setShowBulkEdit(false);
        setBulkEditDomain("");
    };

    // Handlers
    const handleOpenDialog = (email = { id: null, email: "" }) => {
        setCurrentEmail(email);
        setIsEditing(!!email.id);
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setCurrentEmail({ id: null, email: "" });
    };

    const handleSave = () => {
        if (!currentEmail.email) {
            toast.error("Email is required");
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(currentEmail.email)) {
            toast.error("Please enter a valid email address");
            return;
        }

        if (isEditing) {
            // Edit
            setEmails((prev) =>
                prev.map((e) => (e.id === currentEmail.id ? currentEmail : e))
            );
            toast.success("Email updated successfully");
        } else {
            // Add
            const newId = Math.max(...emails.map((e) => e.id), 0) + 1;
            setEmails((prev) => [...prev, { ...currentEmail, id: newId }]);
            toast.success("Email added successfully");
        }
        handleCloseDialog();
    };

    const handleDelete = (id) => {
        Dialog.confirm?.({
            title: "Confirm Delete",
            message: "Are you sure you want to delete this email?",
        });
        setEmails((prev) => prev.filter((e) => e.id !== id));
        toast.success("Email deleted successfully");
    };

    const handleSelectEmail = (id, isSelected) => {
        const newSelected = new Set(selectedIds);
        if (isSelected) {
            newSelected.add(id);
        } else {
            newSelected.delete(id);
        }
        setSelectedIds(newSelected);
    };

    const handleSelectAll = (isSelected) => {
        if (isSelected) {
            setSelectedIds(new Set(filteredEmails.map((e) => e.id)));
        } else {
            setSelectedIds(new Set());
        }
    };

    const handleBulkDelete = () => {
        if (selectedIds.size === 0) {
            toast.error("Please select emails to delete");
            return;
        }
        setShowBulkDelete(true);
    };

    const confirmBulkDelete = () => {
        setEmails((prev) => prev.filter((e) => !selectedIds.has(e.id)));
        toast.success(`${selectedIds.size} email(s) deleted successfully`);
        setSelectedIds(new Set());
        setShowBulkDelete(false);
    };

    const handleRefresh = () => {
        toast.success("Emails refreshed");
    };

    // Check Permissions
    const getPermission = (id) => {
        if (!buttonsPermission) return false;

        if (Array.isArray(buttonsPermission)) {
            const btn = buttonsPermission.find((b) => b.buttonId === id);
            return btn ? btn.permission === true || btn.permission === "Yes" || btn.permission === 1 : false;
        }

        // Object format fallback
        return buttonsPermission[id] === true || buttonsPermission[id] === "Yes" || buttonsPermission[id] === 1;
    };

    const canAdd = getPermission("add");
    const canEdit = getPermission("edit");
    const canDelete = getPermission("delete");

    const allSelected = selectedIds.size === filteredEmails.length && filteredEmails.length > 0;
    const someSelected = selectedIds.size > 0 && !allSelected;

    return (
        <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", pb: 12 }}>
            <Box sx={{ maxWidth: 1600, mx: "auto", px: { xs: 2, md: 4 }, pt: 4 }}>

                {/* Minimal Header */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        justifyContent: "space-between",
                        alignItems: { xs: "flex-start", md: "center" },
                        gap: 2,
                        mb: 5,
                    }}
                >
                    <Box>
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: { xs: "2rem", md: "2.5rem" },
                                fontWeight: 800,
                                letterSpacing: "-1px",
                                background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                mb: 1
                            }}
                        >
                            Email Management
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                                label={`${filteredEmails.length} Emails`}
                                size="small"
                                sx={{
                                    borderRadius: "8px",
                                    fontWeight: 600,
                                    bgcolor: "background.paper",
                                    border: "1px solid",
                                    borderColor: "divider"
                                }}
                            />
                        </Stack>
                    </Box>

                    <Stack direction="row" spacing={2} sx={{ width: { xs: "100%", md: "auto" } }}>
                        <TextField
                            placeholder="Search emails..."
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" fontSize="small" />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                width: { xs: "100%", md: 280 },
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "12px",
                                    backgroundColor: "background.paper",
                                    transition: "all 0.2s",
                                    "&:hover, &.Mui-focused": {
                                        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                                    }
                                },
                            }}
                        />
                        <Button
                            variant={isSelectingMode ? "soft" : "outlined"}
                            color={isSelectingMode ? "primary" : "inherit"}
                            onClick={() => setIsSelectingMode(!isSelectingMode)}
                            sx={{
                                borderRadius: "12px",
                                textTransform: "none",
                                fontWeight: 600,
                                borderColor: "divider",
                                bgcolor: isSelectingMode ? "primary.lighter" : "background.paper",
                                color: isSelectingMode ? "primary.main" : "text.secondary",
                            }}
                        >
                            {isSelectingMode ? "Done" : "Select"}
                        </Button>
                        {canAdd && (
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => handleOpenDialog()}
                                sx={{
                                    borderRadius: "12px",
                                    textTransform: "none",
                                    fontWeight: 600,
                                    px: 3,
                                    background: "var(--primary-color)",
                                    boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                                    "&:hover": {
                                        transform: "translateY(-1px)",
                                        boxShadow: "0 12px 20px rgba(0,0,0,0.15)",
                                    }
                                }}
                            >
                                Add New
                            </Button>
                        )}
                        <Tooltip title="Refresh">
                            <IconButton
                                onClick={handleRefresh}
                                sx={{
                                    bgcolor: "background.paper",
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: "12px"
                                }}
                            >
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>

                {/* Empty State */}
                {filteredEmails.length === 0 && (
                    <Box
                        sx={{
                            textAlign: "center",
                            py: 10,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 2,
                            opacity: 0.7
                        }}
                    >
                        <Box sx={{ fontSize: "4rem" }}>🔍</Box>
                        <Typography variant="h6" color="text.secondary">
                            No emails found matching your criteria.
                        </Typography>
                    </Box>
                )}

                {/* Grid */}
                <Grid container spacing={3}>
                    {filteredEmails.map((item) => (
                        <Grid item xs={12} sm={6} md={4} lg={3} xl={2.4} key={item.id}>
                            <EmailCard
                                email={item}
                                isSelected={selectedIds.has(item.id)}
                                onSelect={(selected) => handleSelectEmail(item.id, selected)}
                                onEdit={handleOpenDialog}
                                onDelete={handleDelete}
                                canEdit={canEdit}
                                canDelete={canDelete}
                                showCheckbox={selectedIds.size > 0 || isSelectingMode} // Logic to show chkbox
                            />
                        </Grid>
                    ))}
                </Grid>
            </Box>

            {/* Floating Bulk Action Bar */}
            <AnimatePresence>
                {selectedIds.size > 0 && (
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        style={{
                            position: "fixed",
                            bottom: 32,
                            left: "50%",
                            transform: "translateX(-50%)",
                            zIndex: 1000,
                        }}
                    >
                        <Paper
                            elevation={4}
                            sx={{
                                display: "flex",
                                items: "center",
                                gap: 3,
                                px: 4,
                                py: 2,
                                borderRadius: "100px",
                                bgcolor: "#1e293b",
                                color: "white",
                                border: "1px solid rgba(255,255,255,0.1)"
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Box
                                    sx={{
                                        width: 24,
                                        height: 24,
                                        borderRadius: "50%",
                                        bgcolor: "primary.main",
                                        color: "white",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontWeight: "bold",
                                        fontSize: "0.8rem"
                                    }}
                                >
                                    {selectedIds.size}
                                </Box>
                                <Typography variant="subtitle2" fontWeight={600}>Selected</Typography>
                            </Box>

                            <Divider orientation="vertical" flexItem sx={{ bgcolor: "rgba(255,255,255,0.2)" }} />

                            <Button
                                size="small"
                                sx={{ color: "white", fontWeight: 500, minWidth: "auto" }}
                                onClick={() => handleSelectAll(!allSelected)}
                            >
                                {allSelected ? "Deselect All" : "Select All"}
                            </Button>

                            {canEdit && (
                                <Button
                                    variant="contained"
                                    color="info"
                                    size="small"
                                    startIcon={<EditIcon fontSize="small" />}
                                    onClick={() => setShowBulkEdit(true)}
                                    sx={{
                                        borderRadius: "20px",
                                        px: 3,
                                        fontWeight: 600,
                                        boxShadow: "none",
                                        mr: 1
                                    }}
                                >
                                    Edit Domain
                                </Button>
                            )}

                            {canDelete && (
                                <Button
                                    variant="contained"
                                    color="error"
                                    size="small"
                                    startIcon={<DeleteIcon fontSize="small" />}
                                    onClick={handleBulkDelete}
                                    sx={{
                                        borderRadius: "20px",
                                        px: 3,
                                        fontWeight: 600,
                                        boxShadow: "none"
                                    }}
                                >
                                    Delete
                                </Button>
                            )}

                            <IconButton
                                size="small"
                                sx={{ color: "rgba(255,255,255,0.6)", ml: 1 }}
                                onClick={() => setSelectedIds(new Set())}
                            >
                                <Box sx={{ fontSize: "1.2rem", lineHeight: 1 }}>&times;</Box>
                            </IconButton>
                        </Paper>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Dialogs logic remains same, just styling updates if needed */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                fullWidth
                maxWidth="sm"
                PaperProps={{
                    sx: { borderRadius: "24px", p: 1 }
                }}
            >
                <DialogTitle
                    sx={{
                        fontWeight: 800,
                        fontSize: "1.5rem",
                        textAlign: "center",
                        pt: 3
                    }}
                >
                    {isEditing ? "Edit Email" : "Add New Email"}
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 4 }}>
                        {isEditing ? "Update the email address details below" : "Enter the email address to add to your list"}
                    </Typography>
                    <TextField
                        autoFocus
                        label="Email Address"
                        type="email"
                        fullWidth
                        variant="outlined"
                        value={currentEmail.email}
                        onChange={(e) =>
                            setCurrentEmail({ ...currentEmail, email: e.target.value })
                        }
                        placeholder="john.doe@example.com"
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: "16px",
                                padding: "4px"
                            },
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 3, justifyContent: "center", gap: 2 }}>
                    <Button
                        onClick={handleCloseDialog}
                        color="inherit"
                        sx={{ borderRadius: "12px", minWidth: 100, fontWeight: 600 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        disabled={!currentEmail.email}
                        sx={{
                            borderRadius: "12px",
                            fontWeight: 600,
                            minWidth: 140,
                            py: 1,
                            boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                        }}
                    >
                        {isEditing ? "Save Changes" : "Add Email"}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={showBulkDelete} onClose={() => setShowBulkDelete(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}>
                <Box sx={{ textAlign: "center", pt: 4, pb: 2 }}>
                    <Box sx={{
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        bgcolor: "error.lighter",
                        color: "error.main",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2rem",
                        mx: "auto",
                        mb: 2
                    }}>
                        <DeleteIcon fontSize="inherit" />
                    </Box>
                    <Typography variant="h6" fontWeight={800} gutterBottom>
                        Delete {selectedIds.size} Emails?
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ px: 4 }}>
                        This action cannot be undone. These emails will be permanently removed.
                    </Typography>
                </Box>
                <DialogActions sx={{ p: 3, justifyContent: "center", gap: 2 }}>
                    <Button
                        onClick={() => setShowBulkDelete(false)}
                        color="inherit"
                        sx={{ borderRadius: "12px", minWidth: 100, fontWeight: 600 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmBulkDelete}
                        variant="contained"
                        color="error"
                        sx={{ borderRadius: "12px", minWidth: 140, fontWeight: 600, py: 1 }}
                    >
                        Yes, Delete
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Bulk Edit Dialog */}
            <Dialog open={showBulkEdit} onClose={() => setShowBulkEdit(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem", textAlign: "center", pt: 3 }}>
                    ✏️ Bulk Edit Domains
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 4 }}>
                        Update the domain for the {selectedIds.size} selected emails.
                    </Typography>
                    <TextField
                        autoFocus
                        label="New Domain"
                        fullWidth
                        variant="outlined"
                        value={bulkEditDomain}
                        onChange={(e) => setBulkEditDomain(e.target.value)}
                        placeholder="@newcompany.com"
                        helperText="e.g. @gmail.com (include the @)"
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                borderRadius: "16px",
                                padding: "4px"
                            },
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 3, justifyContent: "center", gap: 2 }}>
                    <Button
                        onClick={() => setShowBulkEdit(false)}
                        color="inherit"
                        sx={{ borderRadius: "12px", minWidth: 100, fontWeight: 600 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmBulkEdit}
                        variant="contained"
                        color="primary"
                        disabled={!bulkEditDomain || !bulkEditDomain.includes("@") || !bulkEditDomain.includes(".")}
                        sx={{ borderRadius: "12px", minWidth: 140, fontWeight: 600, py: 1 }}
                    >
                        Update All
                    </Button>
                </DialogActions>
            </Dialog >
        </Box >
    );
};

export default EmailManagement;
