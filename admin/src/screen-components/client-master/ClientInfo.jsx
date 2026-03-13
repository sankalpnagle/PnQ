import { Box, Grid, styled, TextField, Typography, Chip, Alert, Divider, alpha } from "@mui/material";
import { Fragment, useEffect, useState } from "react";
import { format, addYears, differenceInDays } from "date-fns";
import { makeStyles } from "@mui/styles";
import ComponentsHeader from "./ComponentsHeader";
import PropTypes from "prop-types";
import ClientDetailTabs from "./client-info/Tabs";
import Info from "./client-info/Info";
import { emailRegex } from "../../constants/emailRegex";
import SingleSelectDropdown from "./SingleSelect";
import {
  getClientSettings,
  updateClientSettings,
} from "../../api/clientmaster/clientDetails";
import { Person } from "@mui/icons-material";
import BusinessIcon from "@mui/icons-material/Business";
import ContactMailOutlinedIcon from "@mui/icons-material/ContactMailOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import PublicIcon from "@mui/icons-material/Public";
import BaseStepper from "../../@core/MUI-Core/BaseStepper";
import MailerFormatSelector from "./client-info/MailerFormatSelector";
import BasketCare from "./client-info/BasketCare";
import useDropdowns from "../../hooks/useDropdowns";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import { snack } from "../../@core/providers/SnackProvider";
import { useApiQuery } from "../../hooks/useApiQuery";
import {
  getClientCities,
  addClientCities,
  removeClientCities,
} from "../../api/clientmaster/clientConfig";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import { BORDER_COLORS } from "../../constants/colors";
import useCountryMaster from "../../hooks/useCountryMaster";

const StyledWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  padding: theme.spacing(0.5),

  margin: "5px 0px",
  "&:hover": {
    backgroundColor: BORDER_COLORS.medium,
    boxShadow: `0px 4px 10px ${theme.palette.primary.main}`,
    transition: "all 0.6s ease",
  },
}));

const StyledText = styled(Typography)({
  fontSize: "1em",
  color: "GrayText",
  textWrap: "nowrap",
  width: 170,
  minWidth: 170,
});
const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const steps = [
  { label: "Client", icon: <BusinessIcon fontSize="medium" /> },
  { label: "Delivery", icon: <Person fontSize="medium" /> },
];

// --- Subscription Alert Helper ---
const getSubscriptionAlert = (subToDate) => {
  if (!subToDate) return null;
  const today = new Date();
  const endDate = new Date(subToDate);
  const daysRemaining = differenceInDays(endDate, today);

  if (daysRemaining < 0) {
    return {
      severity: "error",
      color: "#dc2626",
      bg: "rgba(220,38,38,0.08)",
      icon: <ErrorOutlineIcon fontSize="small" />,
      text: `Subscription expired ${Math.abs(daysRemaining)} day(s) ago`,
    };
  }
  if (daysRemaining <= 30) {
    return {
      severity: "error",
      color: "#dc2626",
      bg: "rgba(220,38,38,0.08)",
      icon: <ErrorOutlineIcon fontSize="small" />,
      text: `Expiring soon — ${daysRemaining} day(s) remaining`,
    };
  }
  if (daysRemaining <= 90) {
    return {
      severity: "warning",
      color: "#ea580c",
      bg: "rgba(234,88,12,0.07)",
      icon: <WarningAmberIcon fontSize="small" />,
      text: `${daysRemaining} day(s) remaining`,
    };
  }
  return {
    severity: "success",
    color: "#16a34a",
    bg: "rgba(22,163,74,0.07)",
    icon: <CheckCircleOutlineIcon fontSize="small" />,
    text: `Active — ${daysRemaining} day(s) remaining`,
  };
};

const SectionHeader = ({ icon, title }) => (
  <Box
    sx={(theme) => ({
      display: "flex",
      alignItems: "center",
      gap: 0.75,
      mb: 1,
      pb: 0.5,
      borderBottom: "2px solid",
      borderImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light}, transparent) 1`,
    })}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 22,
        height: 22,
        borderRadius: "6px",
        background: "var(--gradient-primary)",
        color: "#fff",
        flexShrink: 0,
        "& svg": { color: "#fff !important", fontSize: "inherit" },
      }}
    >
      {icon}
    </Box>
    <Typography
      variant="subtitle2"
      sx={{
        fontWeight: 700,
        fontSize: "0.8rem",
        letterSpacing: "0.3px",
        color: "primary.main",
      }}
    >
      {title}
    </Typography>
  </Box>
);


const ClientInfo = ({ clientId: idForFetch, setGlobalTabValue }) => {
  const classes = useStyle();
  const [tabValue, setTabValue] = useState(0);
  const [clientId, setClientId] = useState("");
  const [encryptedClientId, setEncryptedClientId] = useState("");
  const [clientName, setClientName] = useState("");
  const [address, setAddress] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [designation, setDesignation] = useState("");
  const [emailID, setEmailID] = useState("");
  const [phoneNo, setPhoneNo] = useState();
  const [mobileNumber, setMobileNumber] = useState();
  const [subFromDate, setSubFromDate] = useState(null);
  const [subToDate, setSubToDate] = useState(null);
  const [clientGroupID, setClientGroupID] = useState("");
  const [mailerID, setMailerID] = useState("");
  const [mailerSubject, setMailerSubject] = useState("");
  const [clientCities, setClientCities] = useState([]);
  const [originalClientCities, setOriginalClientCities] = useState([]);
  const [clientCountries, setClientCountries] = useState([]);
  const [originalClientCountries, setOriginalClientCountries] = useState([]);

  // * deliver info
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliverContactPerson, setDeliveryContactPerson] = useState("");
  const [deliverDesignation, setDeliveryDesignation] = useState("");
  const [deliverEmailID, setDeliveryEmailID] = useState("");
  const [deliverPhoneNo, setDeliveryPhoneNo] = useState("");
  const [deliverMobileNumber, setDeliveryMobileNumber] = useState("");

  // * states for comparison
  const [clientInfo, setClientInfo] = useState(null);
  const [mailerInfo, setMailerInfo] = useState(null);
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [basketCareTakers, setBasketCareTakers] = useState(null);
  const [basketCareFormData, setBasketCareFormData] = useState(null);
  const [emailError, setEmailError] = useState(false);

  // * contact stepper
  const [activeStep, setActiveStep] = useState(0);

  // mailer format and logic
  const [mailerLogicAndFormat, setMailerLogicAndFormat] = useState({
    defaultMailerLogic: "",
    defaultMailerFormat: "",
    onlineMailerLogic: "",
    onlineMailerFormat: "",
    printMailerLogic: "",
    printMailerFormat: "",
    bothMailerLogic: "",
    bothMailerFormat: "",
  });

  useEffect(() => {
    const today = new Date();
    const nextYear = addYears(today, 1);

    setSubFromDate(format(today, "yyyy-MM-dd"));
    setSubToDate(format(nextYear, "yyyy-MM-dd"));
  }, []);

  // hooks
  const { clientGroupArray: clientGroupOptions, cityArray } = useDropdowns();
  const { countries: countryOptions } = useCountryMaster();
  const { data, isLoading } = useApiQuery({
    queryKey: "clientCities",
    apiFn: getClientCities,
    params: { clientId },
    enabled: !!clientId,
  });

  // construct screenMailerFormat

  // * fetch main data
  const fetchData = async () => {
    try {
      const data = await getClientSettings(idForFetch);

      let clientInfo = data?.clientInfo;
      setClientInfo(clientInfo);
      setClientId(clientInfo?.clientId);
      setEncryptedClientId(encryptedClientId || "");
      setClientName(clientInfo?.clientName);
      setAddress(clientInfo?.clientAddress);
      setContactPerson(clientInfo?.contactPerson);
      setDesignation(clientInfo?.designation);
      setEmailID(clientInfo?.email);

      const email = clientInfo?.email || "";
      setEmailError(!emailRegex.test(email));
      setPhoneNo(clientInfo?.phone);
      setMobileNumber(clientInfo?.mobile);
      setSubFromDate(clientInfo?.fromDate);
      setSubToDate(clientInfo?.toDate);
      setClientGroupID(clientInfo?.clientGroupId);
      setClientCountries(clientInfo?.countries || []);
      setOriginalClientCountries(clientInfo?.countries || []);

      let mailerInfo = data?.mailerInfo;
      setMailerID(mailerInfo?.mailerId);
      setMailerSubject(mailerInfo?.mailerSubject);
      const {
        mailerFormat: defaultMailerFormat,
        mailerLogic: defaultMailerLogic,
        screenMailerFormat = {},
      } = mailerInfo || {};

      const { print = {}, online = {}, both = {} } = screenMailerFormat;

      setMailerLogicAndFormat({
        defaultMailerFormat,
        defaultMailerLogic,
        printMailerFormat: print.mailerFormat,
        printMailerLogic: print.mailerLogic,
        onlineMailerFormat: online.mailerFormat,
        onlineMailerLogic: online.mailerLogic,
        bothMailerFormat: both.mailerFormat,
        bothMailerLogic: both.mailerLogic,
      });

      setMailerInfo(mailerInfo);

      let deliveryInfo = data?.deliveryInfo;
      setDeliveryInfo(deliveryInfo);
      setDeliveryAddress(deliveryInfo?.clientAddress || "");
      setDeliveryContactPerson(deliveryInfo?.contactPerson || "");
      setDeliveryDesignation(deliveryInfo?.designation || "");
      setDeliveryEmailID(deliveryInfo?.email || "");
      setDeliveryMobileNumber(deliveryInfo?.mobile || "");
      setDeliveryPhoneNo(deliveryInfo?.phone || "");

      // Basket Care Takers
      const basketCareTakersData = data?.basketCareTakers;
      if (basketCareTakersData) {
        setBasketCareTakers(basketCareTakersData);
      }
    } catch (error) {
      snack.error("Something went wrong.");
    }
  };
  useEffect(() => {
    if (idForFetch) {
      fetchData();
    }
  }, [idForFetch]);

  useEffect(() => {
    if (data) {
      const ids = data?.data?.responseData?.data?.map((item) => item.id) || [];
      setClientCities(ids);
      setOriginalClientCities(ids);
    }
  }, [data]);

  const [updateLoading, setUpdateLoading] = useState(false);

  function isGreater(obj = {}) {
    return Object.keys(obj).length;
  }

  const handleUpdate = async () => {
    try {
      const isEmailInvalid = !emailID || emailID === "na";
      const isPhoneOrMobileInvalid = !phoneNo && !mobileNumber;
      let isValidMailerFields =
        !activeStep && (!!isPhoneOrMobileInvalid || isEmailInvalid);
      if (isValidMailerFields) {
        snack.error("EmailID, PhoneNo or MobileNumber are required for user.");
        return;
      }
      setUpdateLoading(true);
      const requestData = {
        clientId,
      };
      const clientInfoLocal = {};
      const mailerInfoLocal = {};
      const deliveryInfoLocal = {};
      if (clientInfo?.clientName !== clientName)
        clientInfoLocal.clientName = clientName;
      if (clientInfo?.clientAddress !== address)
        clientInfoLocal.clientAddress = address;
      if (clientInfo?.contactPerson !== contactPerson)
        clientInfoLocal.contactPerson = contactPerson;
      if (clientInfo?.designation !== designation)
        clientInfoLocal.designation = designation;
      if (clientInfo?.email !== emailID) clientInfoLocal.email = emailID;
      if (clientInfo?.phone !== phoneNo) clientInfoLocal.phone = phoneNo;
      if (clientInfo?.mobile !== mobileNumber)
        clientInfoLocal.mobile = mobileNumber;
      if (clientInfo?.fromDate !== subFromDate)
        clientInfoLocal.fromDate = format(subFromDate, "yyyy-MM-dd HH:MM:ss");
      if (clientInfo?.toDate !== subToDate)
        clientInfoLocal.toDate = format(subToDate, "yyyy-MM-dd HH:MM:ss");
      if (clientInfo?.clientGroupId !== clientGroupID)
        clientInfoLocal.clientGroupId = clientGroupID;

      // Check if countries changed
      const countriesSorted = [...clientCountries].sort();
      const originalCountriesSorted = [...originalClientCountries].sort();
      const countriesChanged =
        JSON.stringify(countriesSorted) !== JSON.stringify(originalCountriesSorted);
      if (countriesChanged) {
        clientInfoLocal.countries = clientCountries;
      }

      if (Object.keys(clientInfoLocal).length) {
        requestData.clientInfo = clientInfoLocal;
      }
      if (mailerInfo?.mailerId !== mailerID)
        mailerInfoLocal.mailerId = mailerID;
      if (mailerInfo?.mailerSubject !== mailerSubject)
        mailerInfoLocal.mailerSubject = mailerSubject;
      if (mailerInfo?.mailerFormat !== mailerLogicAndFormat.defaultMailerFormat)
        mailerInfoLocal.mailerFormat = mailerLogicAndFormat.defaultMailerFormat;
      if (mailerInfo?.mailerLogic !== mailerLogicAndFormat.defaultMailerLogic)
        mailerInfoLocal.mailerLogic = mailerLogicAndFormat.defaultMailerLogic;
      if (Object.keys(mailerInfoLocal).length) {
        requestData.mailerInfo = mailerInfoLocal;
      }

      if (deliveryInfo?.clientAddress !== deliveryAddress && deliveryAddress)
        deliveryInfoLocal.clientAddress = deliveryAddress;
      if (
        deliveryInfo?.contactPerson !== deliverContactPerson &&
        deliverContactPerson
      )
        deliveryInfoLocal.contactPerson = deliverContactPerson;
      if (
        deliveryInfo?.designation !== deliverDesignation &&
        deliverDesignation
      )
        deliveryInfoLocal.designation = deliverDesignation;
      if (deliveryInfo?.email !== deliverEmailID && deliverEmailID)
        deliveryInfoLocal.email = deliverEmailID;
      if (deliveryInfo?.phone !== deliverPhoneNo && deliverPhoneNo)
        deliveryInfoLocal.phone = deliverPhoneNo;
      if (deliveryInfo?.mobile !== deliverMobileNumber && deliverMobileNumber)
        deliveryInfoLocal.mobile = deliverMobileNumber;
      if (Object.keys(deliveryInfoLocal).length) {
        requestData.deliveryInfo = deliveryInfoLocal;
      }
      const screenMailerFormat = {};

      // printScreen
      const print = {};
      if (
        mailerInfo?.screenMailerFormat?.printScreen?.mailerFormat !==
        mailerLogicAndFormat.printMailerFormat
      ) {
        print.mailerFormat = mailerLogicAndFormat.printMailerFormat;
      }
      if (
        mailerInfo?.screenMailerFormat?.printScreen?.mailerLogic !==
        mailerLogicAndFormat.printMailerLogic
      ) {
        print.mailerLogic = mailerLogicAndFormat.printMailerLogic;
      }
      if (isGreater(print)) screenMailerFormat.print = print;

      // onlineScreen
      const online = {};
      if (
        mailerInfo?.screenMailerFormat?.onlineScreen?.mailerFormat !==
        mailerLogicAndFormat.onlineMailerFormat
      ) {
        online.mailerFormat = mailerLogicAndFormat.onlineMailerFormat;
      }
      if (
        mailerInfo?.screenMailerFormat?.onlineScreen?.mailerLogic !==
        mailerLogicAndFormat.onlineMailerLogic
      ) {
        online.mailerLogic = mailerLogicAndFormat.onlineMailerLogic;
      }
      if (isGreater(online)) screenMailerFormat.online = online;

      // both
      const both = {};
      if (
        mailerInfo?.screenMailerFormat?.both?.mailerFormat !==
        mailerLogicAndFormat.bothMailerFormat
      ) {
        both.mailerFormat = mailerLogicAndFormat.bothMailerFormat;
      }
      if (
        mailerInfo?.screenMailerFormat?.both?.mailerLogic !==
        mailerLogicAndFormat.bothMailerLogic
      ) {
        both.mailerLogic = mailerLogicAndFormat.bothMailerLogic;
      }
      if (isGreater(both)) screenMailerFormat.both = both;

      // Basket Care Takers - compare and add changed fields
      if (basketCareFormData) {
        const basketCareTakersLocal = {};
        const tabKeys = ["primary", "alternative", "finance"];
        const fieldKeys = ["name", "contact", "altContact", "email"];

        tabKeys.forEach((tabKey) => {
          const original = basketCareTakers?.[tabKey] || {};
          const current = basketCareFormData?.[tabKey] || {};
          const changed = {};

          fieldKeys.forEach((fieldKey) => {
            const origVal = String(original[fieldKey] ?? "");
            const currVal = String(current[fieldKey] ?? "");
            if (origVal !== currVal) {
              changed[fieldKey] = current[fieldKey];
            }
          });

          if (Object.keys(changed).length) {
            basketCareTakersLocal[tabKey] = changed;
          }
        });

        if (Object.keys(basketCareTakersLocal).length) {
          requestData.basketCareTakers = basketCareTakersLocal;
        }
      }

      // Final check
      if (isGreater(screenMailerFormat)) {
        requestData.mailerInfo ??= {};
        requestData.mailerInfo.screenMailerFormat = screenMailerFormat;
      }

      // Handle cities changes
      const currentCities = clientCities || [];
      const originalCities = originalClientCities || [];

      // Find cities to add (in current but not in original)
      const citiesToAdd = currentCities.filter(
        (cityId) => !originalCities.includes(cityId),
      );

      // Find cities to remove (in original but not in current)
      const citiesToRemove = originalCities.filter(
        (cityId) => !currentCities.includes(cityId),
      );

      // Call API to add cities if any
      if (citiesToAdd.length > 0) {
        try {
          await addClientCities({
            clientId,
            cityIds: citiesToAdd,
          });
        } catch (error) {
          snack.error("Failed to add cities.");
          throw error;
        }
      }

      // Call API to remove cities if any
      if (citiesToRemove.length > 0) {
        try {
          await removeClientCities({
            clientId,
            cityIds: citiesToRemove,
          });
        } catch (error) {
          snack.error("Failed to remove cities.");
          throw error;
        }
      }

      const response = await updateClientSettings(requestData);
      if (response.status === 200) {
        snack.success(response.data.processStatus.message);
        fetchData();
        setTabValue(1);
      }
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const subscriptionAlert = getSubscriptionAlert(subToDate);

  return (
    <Fragment>
      <ClientDetailTabs value={tabValue} setValue={setTabValue} />
      {!tabValue ? (
        <Box
          sx={(theme) => ({
            border: "1px solid",
            borderColor: alpha(theme.palette.divider, 0.15),
            borderRadius: "10px",
            overflow: "hidden",
            background:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.background.paper, 0.6)
                : "#fff",
            boxShadow:
              theme.palette.mode === "dark"
                ? "0 2px 12px rgba(0,0,0,0.3)"
                : "0 1px 8px rgba(0,0,0,0.05)",
          })}
        >
          {/* Header */}
          <ComponentsHeader
            title="Client Details & Mailer Formats"
            loading={updateLoading}
            onSave={handleUpdate}
          />

          <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1.5 }}>

            {/* ── Row 1: Contact Info + Subscription (same height) ── */}
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "stretch", flexWrap: { xs: "wrap", md: "nowrap" } }}>
              {/* Contact Info */}
              <Box
                sx={(theme) => ({
                  flex: 1,
                  minWidth: 0,
                  p: 1.5,
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: alpha(theme.palette.divider, 0.1),
                  background:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.background.default, 0.3)
                      : alpha("#f8fafc", 0.6),
                  display: "flex",
                  flexDirection: "column",
                })}
              >
                <SectionHeader
                  icon={<ContactMailOutlinedIcon sx={{ fontSize: "0.5rem" }} />}
                  title="Contact Information"
                />

                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 5, marginTop: "30px", flex: 1 }}>
                  <Box sx={{ maxWidth: 180, flexShrink: 0 }}>
                    <BaseStepper
                      activeStep={activeStep}
                      setActiveStep={setActiveStep}
                      steps={steps}
                    />
                  </Box>

                  <Grid container spacing={1.5} sx={{ flex: 1 }}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        value={!activeStep ? address : deliveryAddress}
                        onChange={(e) =>
                          !activeStep
                            ? setAddress(e.target.value)
                            : setDeliveryAddress(e.target.value)
                        }
                        InputProps={{
                          style: { fontSize: "0.9em" },
                        }}
                        fullWidth
                        size="small"
                        label="Address"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        size="small"
                        variant="outlined"
                        label="Contact Person"
                        value={!activeStep ? contactPerson : deliverContactPerson}
                        onChange={(e) =>
                          !activeStep
                            ? setContactPerson(e.target.value)
                            : setDeliveryContactPerson(e.target.value)
                        }
                        InputProps={{
                          style: { fontSize: "0.9em" },
                        }}
                        fullWidth
                        required
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        size="small"
                        variant="outlined"
                        label="Designation"
                        value={!activeStep ? designation : deliverDesignation}
                        onChange={(e) =>
                          !activeStep
                            ? setDesignation(e.target.value)
                            : setDeliveryDesignation(e.target.value)
                        }
                        InputProps={{
                          style: { fontSize: "0.9em" },
                        }}
                        fullWidth
                        required
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        value={!activeStep ? emailID : deliverEmailID}
                        onChange={(e) => {
                          if (!activeStep) {
                            setEmailID(e.target.value);
                          } else {
                            setDeliveryEmailID(e.target.value);
                          }
                          setEmailError(!emailRegex.test(e.target.value));
                        }}
                        type="email"
                        required
                        label="Email"
                        InputProps={{ style: { fontSize: "0.9em" } }}
                        error={emailError}
                        size="small"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        InputProps={{ style: { fontSize: "0.9em" } }}
                        InputLabelProps={{ shrink: String(!activeStep ? phoneNo : deliverPhoneNo).length > 0 }}
                        type="number"
                        value={!activeStep ? phoneNo : deliverPhoneNo}
                        onChange={(e) => {
                          if (!activeStep) {
                            setPhoneNo(e.target.value);
                          }
                          setDeliveryPhoneNo(e.target.value);
                        }}
                        label="Phone"
                        size="small"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        InputProps={{ style: { fontSize: "0.9em" } }}
                        InputLabelProps={{ shrink: !!(!activeStep ? mobileNumber : deliverMobileNumber) }}
                        type="number"
                        label="Mobile"
                        size="small"
                        error={
                          !activeStep
                            ? String(mobileNumber).length !== 10
                            : String(deliverMobileNumber).length !== 10
                        }
                        value={!activeStep ? mobileNumber : deliverMobileNumber}
                        onChange={(e) => {
                          !activeStep
                            ? setMobileNumber(e.target.value)
                            : setDeliveryMobileNumber(e.target.value);
                        }}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </Box>

              {/* Subscription */}
              <Box
                sx={(theme) => ({
                  width: { xs: "100%", md: 300 },
                  flexShrink: 0,
                  p: 1.5,
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: alpha(theme.palette.divider, 0.1),
                  background:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.background.default, 0.3)
                      : alpha("#f8fafc", 0.6),
                  display: "flex",
                  flexDirection: "column",
                })}
              >
                <SectionHeader
                  icon={<EventNoteOutlinedIcon sx={{ fontSize: "0.85rem" }} />}
                  title="Subscription"
                />

                <Box sx={{ display: "flex", marginTop: "25px", flexDirection: "column", gap: 1.5, flex: 1, justifyContent: "center" }}>
                  <BaseDatePicker
                    label="Start Date"
                    showTime
                    size="small"
                    fullWidth
                    value={subFromDate}
                    onChange={(value) => setSubFromDate(value)}
                  />
                  <BaseDatePicker
                    label="End Date"
                    showTime
                    size="small"
                    fullWidth
                    value={subToDate}
                    onChange={(value) => setSubToDate(value)}
                  />
                  {subscriptionAlert && (
                    <Chip
                      icon={subscriptionAlert.icon}
                      label={subscriptionAlert.text}
                      size="small"
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.7rem",
                        color: subscriptionAlert.color,
                        backgroundColor: subscriptionAlert.bg,
                        border: `1px solid ${subscriptionAlert.color}22`,
                        "& .MuiChip-icon": {
                          color: subscriptionAlert.color,
                        },
                        alignSelf: "flex-start",
                      }}
                    />
                  )}
                </Box>
              </Box>
            </Box>

            {/* ── Row 2: Client Details + Cities & Countries (same height) ── */}
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "stretch", flexWrap: { xs: "wrap", md: "nowrap" } }}>
              {/* Client Details */}
              <Box
                sx={(theme) => ({
                  flex: 1,
                  minWidth: 0,
                  p: 1.5,
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: alpha(theme.palette.divider, 0.1),
                  background:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.background.default, 0.3)
                      : alpha("#f8fafc", 0.6),
                  display: "flex",
                  flexDirection: "column",
                })}
              >
                <SectionHeader
                  icon={<BadgeOutlinedIcon sx={{ fontSize: "0.85rem" }} />}
                  title="Client Details"
                />

                <Grid container spacing={1.5} marginTop={"25px"} sx={{ flex: 1 }}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      size="small"
                      variant="outlined"
                      label="Client Id"
                      value={clientId || idForFetch}
                      onChange={(e) => setClientId(e.target.value)}
                      InputProps={{ readOnly: true, style: { fontSize: "0.9em" } }}
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      size="small"
                      variant="outlined"
                      label="Client Name"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      fullWidth
                      InputProps={{ style: { fontSize: "0.9em" } }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <SingleSelectDropdown
                      label="clientGroupName"
                      id="clientGroupId"
                      options={clientGroupOptions || []}
                      value={clientGroupID}
                      onChange={(e) => setClientGroupID(e.target.value)}
                      inputLabel={"Client Group"}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      size="small"
                      variant="outlined"
                      label="Email Id"
                      value={mailerID}
                      onChange={(e) => setEmailID(e.target.value)}
                      fullWidth
                      InputProps={{ style: { fontSize: "0.9em" } }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      size="small"
                      variant="outlined"
                      label="Mail Subject"
                      value={mailerSubject}
                      onChange={(e) => setMailerSubject(e.target.value)}
                      fullWidth
                      InputProps={{ style: { fontSize: "0.9em" } }}
                    />
                  </Grid>
                </Grid>
              </Box>

              {/* Cities & Countries */}
              <Box
                sx={(theme) => ({
                  width: { xs: "100%", md: 300 },
                  flexShrink: 0,
                  p: 1.5,
                  borderRadius: "8px",
                  border: "1px solid",
                  borderColor: alpha(theme.palette.divider, 0.1),
                  background:
                    theme.palette.mode === "dark"
                      ? alpha(theme.palette.background.default, 0.3)
                      : alpha("#f8fafc", 0.6),
                  display: "flex",
                  flexDirection: "column",
                })}
              >
                <SectionHeader
                  icon={<PublicIcon sx={{ fontSize: "0.85rem" }} />}
                  title="Cities & Countries"
                />

                <Box sx={{ display: "flex", marginTop: "25px", flexDirection: "column", gap: 1.5, flex: 1, justifyContent: "center" }}>
                  <CustomMultiSelect
                    keyId="cityId"
                    keyName="cityName"
                    options={cityArray || []}
                    selectedItems={clientCities}
                    setSelectedItems={setClientCities}
                    title="Cities"
                    dropdownToggleWidth={"100%"}
                    dropdownWidth={"100%"}
                    height={2}
                  />
                  <CustomMultiSelect
                    keyId="countryId"
                    keyName="countryName"
                    options={countryOptions}
                    selectedItems={clientCountries}
                    setSelectedItems={setClientCountries}
                    title="Countries"
                    dropdownToggleWidth={"100%"}
                    dropdownWidth={"100%"}
                    height={2}
                  />
                </Box>
              </Box>
            </Box>
          </Box>

          {/* ── Row 3: Mailer Format + Basket Care (side by side) ── */}
          <Box sx={{ px: 1.5, pb: 1.5, display: "flex", gap: 1.5, alignItems: "stretch", flexWrap: { xs: "wrap", md: "nowrap" } }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <MailerFormatSelector
                mailerLogicAndFormat={mailerLogicAndFormat}
                setMailerLogicAndFormat={setMailerLogicAndFormat}
              />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <BasketCare data={basketCareTakers} onChange={setBasketCareFormData} />
            </Box>
          </Box>
        </Box>
      ) : (
        <Info
          StyledText={StyledText}
          StyledWrapper={StyledWrapper}
          classes={classes}
          clientId={clientId}
          setGlobalTabValue={setGlobalTabValue}
        />
      )}
    </Fragment>
  );
};

ClientInfo.propTypes = {
  clientId: PropTypes.string.isRequired,
  setGlobalTabValue: PropTypes.func.isRequired,
};
export default ClientInfo;
