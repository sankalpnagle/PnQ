/* eslint-disable react-hooks/exhaustive-deps */
import { Box, Button, Divider, Tab, Tabs, Typography } from "@mui/material";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import MailerSchedularGrid from "../screen-components/online-mailer-schedular/MailerSchedularGrid";
import EditDialog from "../screen-components/online-mailer-schedular/EditDialog";
import SearchFilters from "../screen-components/online-mailer-schedular/SearchFilters";
import SendMailGrid from "../screen-components/online-mailer-schedular/SendMailGrid";
import WhatsappContact from "../screen-components/online-mailer-schedular/WhatsappContact";
import axiosInstance from "../../axiosConfig";

// Icons
import SettingsIcon from "@mui/icons-material/Settings";
import EmailIcon from "@mui/icons-material/Email";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import AddIcon from "@mui/icons-material/Add";

const OnlineMailSchedular = () => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(0);
  const [scheduleData, setScheduleData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [clientIds, setClientIds] = useState([]);

  const handleClose = () => setOpen(false);
  const handleChange = (event, newValue) => setValue(newValue);

  const fetchData = async () => {
    setClientIds([]);
    try {
      setLoading(true);
      const { data } = await axiosInstance.get(`/mailerSchedulerData`);
      const response = data.responseData;
      if (response.statusCode === 1) {
        const activeClients = response.data || [];
        setScheduleData(activeClients);
        setClientIds(activeClients.map((item) => item.clientId));
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tabs[value]?.requiresFetch) {
      fetchData();
    }
  }, [value]);

  // Tabs Configuration
  const tabs = [
    {
      label: "Config",
      icon: <SettingsIcon />,
      render: () => (
        <>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 2,
            }}
          >
            <Typography variant="h6">Online Mail Schedule Details</Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setOpen(true)}
            >
              Add
            </Button>
          </Box>
          <Divider sx={{ my: 2 }} />
          <MailerSchedularGrid
            loading={loading}
            scheduleData={scheduleData}
            setScheduleData={setScheduleData}
            handleFetch={fetchData}
          />
        </>
      ),
      requiresFetch: true,
    },
    {
      label: "Whatsapp Contact",
      icon: <WhatsAppIcon />,
      render: () => <WhatsappContact />,
    },
    {
      label: "Send Mail",
      icon: <EmailIcon />,
      render: () => (
        <>
          <SearchFilters />
          <Divider sx={{ my: 2 }} />
          <SendMailGrid />
        </>
      ),
    },
  ];

  return (
    <Box sx={{ px: 2 }}>
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="online mail scheduler tabs"
      >
        {tabs.map((tab, index) => (
          <Tab
            key={index}
            label={tab.label}
            icon={tab.icon}
            iconPosition="start"
            id={`simple-tab-${index}`}
            aria-controls={`simple-tabpanel-${index}`}
          />
        ))}
      </Tabs>

      <Divider />

      {/* Tab Content */}
      <Box sx={{ mt: 2 }}>{tabs[value]?.render()}</Box>

      {/* Dialog for Add/Edit */}
      <EditDialog
        open={open}
        handleClose={handleClose}
        openedFromWhere="add"
        handleFetch={fetchData}
        clientIds={clientIds}
        row={null}
      />
    </Box>
  );
};

export default OnlineMailSchedular;
