import React, { Suspense, useCallback, useState } from "react";
import { keyframes } from "@mui/system";
import PropTypes from "prop-types";
import {
  Box,
  IconButton,
  Button,
  FormControl,
  Select,
  MenuItem,
  Typography,
  CircularProgress,
  Tooltip,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SyncIcon from "@mui/icons-material/Sync";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import EmailIcon from "@mui/icons-material/Email";
import BusinessIcon from "@mui/icons-material/Business";
import PublicIcon from "@mui/icons-material/Public";
import LocationOnIcon from "@mui/icons-material/LocationOn";
// import SettingsIcon from "@mui/icons-material/Settings";
import PersonIcon from "@mui/icons-material/Person";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { useApiMutation } from "../../hooks/useApiMutation";
import { syncClient } from "../../api/elasticSync/elasticSync";
import { snack } from "../../@core/providers/SnackProvider";

// lazy imports
const ClientDetail = React.lazy(() => import("./ClientDetail"));
const UsersPermission = React.lazy(
  () => import("./usersPermission/UsersPermission"),
);
const CompanyBasket = React.lazy(() => import("./CompanyBasket"));
const OnlinePublicationNew = React.lazy(() => import("./OnlinePublicationNew"));
const BasketCityPubPage = React.lazy(
  () => import("../basketCityPub-components/BasketCityPubPage"),
);
// const DossierSettings = React.lazy(() => import("./DossierSettings"));
const ClientNameDisplay = React.lazy(() => import("./ClientNameDisplay"));
const EmailDetails = React.lazy(() => import("./emailDetails/EmailDetails"));

const EditAddModal = ({ open, onClose, row }) => {
  const blink = keyframes`
    0% { opacity: 1; }
    50% { opacity: 0.35; }
    100% { opacity: 1; }
  `;
  const [activeStep, setActiveStep] = useState(0);
  const [showSyncWarning, setShowSyncWarning] = useState(false);

  // Mutation for syncing client
  const syncClientMutation = useApiMutation(syncClient, {
    onSuccess: (data) => {
      snack.success(data?.message || "Client synced successfully");
      setShowSyncWarning(false);
    },
    onError: (error) => {
      console.error("Error syncing client:", error);
      snack.error(error?.response?.data?.message || "Failed to sync client");
    },
  });

  const handleSyncClient = () => {
    if (!row?.clientId) {
      snack.error("Client ID is required to sync");
      return;
    }

    syncClientMutation.mutate({ client_id: row.clientId });
  };

  const steps = [
    { label: "Client Detail", icon: <AccountCircleIcon /> },
    { label: "User Permissions", icon: <PersonIcon /> },
    // { label: "Dossier Settings", icon: <SettingsIcon /> },
    { label: "Email Details", icon: <EmailIcon /> },
    { label: "Company Basket", icon: <BusinessIcon /> },
    { label: "Online Publications", icon: <PublicIcon /> },
    { label: "Print Publications", icon: <LocationOnIcon /> },
  ];

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    }
  };

  const handleStepJump = (stepIndex) => {
    setActiveStep(stepIndex);
  };

  const getStepContent = useCallback(
    (step) => {
      switch (step) {
        case 0:
          return (
            <ClientDetail
              clientId={row?.clientId}
              setSelectedItem={() => {}}
              setSelectedMainTab={() => {}}
            />
          );
        case 1:
          return <UsersPermission clientId={row?.clientId} />;
        // case 2:
        //   return <DossierSettings row={row} />;
        case 2:
          return (
            <EmailDetails
              clientId={row?.clientId}
              setSelectedMainTab={() => {}}
              subscriptionEndDate={row?.toDate}
            />
          );
        case 3:
          return (
            <CompanyBasket
              clientId={row?.clientId}
              setSelectedMainTab={() => {}}
              subscriptionEndDate={row?.toDate}
            />
          );
        case 4:
          return (
            <OnlinePublicationNew
              clientId={row?.clientId}
              setSelectedMainTab={() => {}}
              setShowSyncWarning={setShowSyncWarning}
            />
          );
        case 5:
          return (
            <BasketCityPubPage
              row={row}
              setShowSyncWarning={setShowSyncWarning}
            />
          );
        default:
          return <p>No content available</p>;
      }
    },
    [row],
  );

  return (
    <BaseSlideModal
      open={open}
      onClose={onClose}
      sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      size="xxl"
      height={"100vh"}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          position: "relative",
        }}
      >
        {/* Compact Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
            py: 0.75,
            borderBottom: 2,
            borderColor: "primary.main",
            bgcolor: "background.paper",
          }}
        >
          <ClientNameDisplay row={row} />

          <Box display="flex" alignItems="center" gap={1}>
            {/* show sync alert */}
            {showSyncWarning && (
              <Alert
                severity="error"
                sx={{ animation: `${blink} 1s ease-in-out infinite` }}
              >
                <Typography variant="body2">
                  Please click on <b>sync client</b> to update the data to
                  client side once processing is complete.
                </Typography>
              </Alert>
            )}
            {/* sync client */}
            <Tooltip
              title={
                syncClientMutation.isPending
                  ? "Syncing..."
                  : "Sync Client to Elastic"
              }
            >
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleSyncClient}
                  disabled={syncClientMutation.isPending || !row?.clientId}
                  startIcon={
                    syncClientMutation.isPending ? (
                      <CircularProgress size={16} />
                    ) : (
                      <SyncIcon />
                    )
                  }
                  sx={{ fontSize: "0.75rem", py: 0.5 }}
                >
                  Sync Client
                </Button>
              </span>
            </Tooltip>

            {/* jumper */}
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <Select
                value={activeStep}
                onChange={(e) => handleStepJump(e.target.value)}
                displayEmpty
                sx={{
                  fontSize: "0.85rem",
                  "& .MuiSelect-select": {
                    py: 0.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  },
                }}
              >
                {steps.map((step, index) => (
                  <MenuItem key={index} value={index}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Box sx={{ fontSize: "1rem", display: "flex" }}>
                        {step.icon}
                      </Box>
                      <Typography fontSize="0.85rem">{step.label}</Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <IconButton onClick={onClose} size="small">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {/* Content Area - Full Height */}
        <Box sx={{ flex: 1, overflow: "auto", pb: 10 }}>
          <Suspense
            fallback={
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                py={4}
              >
                <CircularProgress />
              </Box>
            }
          >
            {getStepContent(activeStep)}
          </Suspense>
        </Box>

        {/* Floating Navigation Footer */}
        <Box
          sx={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1200,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              bgcolor: "primary.main",
              backdropFilter: "blur(20px)",
              boxShadow: 6,
              borderRadius: 5,
              px: 3,
              py: 1.5,
              border: 1,
              borderColor: "primary.dark",
            }}
          >
            <Button
              variant="contained"
              onClick={handleBack}
              disabled={activeStep === 0}
              startIcon={<ArrowBackIcon />}
              size="small"
              sx={{
                bgcolor: "primary.dark",
                color: "primary.contrastText",
                fontWeight: 700,
                px: 2,
                minWidth: 100,
                "&:hover": {
                  bgcolor: "primary.darker",
                  transform: "translateY(-2px)",
                  boxShadow: 3,
                },
                "&:disabled": {
                  bgcolor: "action.disabledBackground",
                  color: "action.disabled",
                },
                transition: "all 0.3s ease",
              }}
            >
              Prev
            </Button>

            <Box
              display="flex"
              alignItems="center"
              gap={0.8}
              sx={{
                px: 2,
              }}
            >
              {steps.map((step, index) => (
                <Box
                  key={index}
                  sx={{
                    width: activeStep === index ? 36 : 10,
                    height: 10,
                    borderRadius: 5,
                    bgcolor:
                      activeStep === index
                        ? "background.paper"
                        : activeStep > index
                          ? "success.main"
                          : "primary.light",
                    transition: "all 0.4s ease",
                    cursor: "pointer",
                    boxShadow: activeStep === index ? 2 : "none",
                    "&:hover": {
                      width: 36,
                      bgcolor:
                        activeStep === index
                          ? "background.paper"
                          : activeStep > index
                            ? "success.dark"
                            : "primary.lighter",
                    },
                  }}
                  onClick={() => handleStepJump(index)}
                />
              ))}
            </Box>

            <Typography
              variant="caption"
              fontWeight={700}
              color="primary.contrastText"
              sx={{
                minWidth: 140,
                textAlign: "center",
                px: 1,
              }}
            >
              {steps[activeStep].label}
            </Typography>

            <Button
              variant="contained"
              onClick={handleNext}
              disabled={activeStep === steps.length - 1}
              endIcon={<ArrowForwardIcon />}
              size="small"
              sx={{
                bgcolor: "background.paper",
                color: "primary.main",
                fontWeight: 700,
                px: 2,
                minWidth: 100,
                "&:hover": {
                  bgcolor: "background.default",
                  transform: "translateY(-2px)",
                  boxShadow: 4,
                },
                "&:disabled": {
                  bgcolor: "action.disabledBackground",
                  color: "action.disabled",
                },
                transition: "all 0.3s ease",
              }}
            >
              {activeStep === steps.length - 1 ? "Finish" : "Next"}
            </Button>
          </Box>
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

EditAddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  row: PropTypes.object,
};

export default EditAddModal;
