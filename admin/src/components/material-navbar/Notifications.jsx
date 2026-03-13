import {
  Badge,
  Box,
  IconButton,
  Popover,
  List,
  ListItem,
  ListItemText,
  Typography,
  Divider,
  Snackbar,
  Link,
} from "@mui/material";
import CircleIcon from "@mui/icons-material/Circle";
import GetAppIcon from "@mui/icons-material/GetApp";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useEffect, useState } from "react";
import { Close } from "@mui/icons-material";
import { format } from "date-fns";
import { motion } from "framer-motion";
import useWebSocket from "../../hooks/useWebSockets";
import { url_mongo } from "../../constants/baseUrl";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState({
    message: "",
    link: "",
    jobId: "",
  });
  const [displayedJobIds, setDisplayedJobIds] = useState([]);
  const splittedUrl = url_mongo.split("//")[1];

  const jobUpdates = useWebSocket(`wss:${splittedUrl}/wss/jobs`);

  const playNotificationSound = () => {
    const audio = new Audio("/notification_tone.mp3");
    audio.play();
  };

  useEffect(() => {
    if (Array.isArray(jobUpdates) && jobUpdates.length > 0) {
      const sweetName = localStorage.getItem("sweetName");
      const completedJob = jobUpdates.find(
        (item) =>
          item.jobStatus === "Completed" &&
          !displayedJobIds.includes(item.jobId) &&
          item.userId === sweetName
      );

      if (completedJob) {
        setSnackbarMessage((prev) => ({
          ...prev,
          message: `Job ${completedJob.jobId} completed!`,
          link: completedJob?.jobFileLink,
          jobId: completedJob?.jobId,
        }));
        setOpenSnackbar(true);
        const notificationPermission = localStorage.getItem("common");
        const audioPermission = JSON.parse(notificationPermission);
        if (audioPermission?.notificationSound === "on") {
          playNotificationSound();
        }
        setDisplayedJobIds((prevJobIds) => [...prevJobIds, completedJob.jobId]);
      }
    }
  }, [jobUpdates, displayedJobIds]);

  // Load notifications from localStorage
  useEffect(() => {
    const savedNotifications =
      JSON.parse(localStorage.getItem("notifications")) || [];
    setNotifications(savedNotifications);
  }, []);

  // Update notifications when jobUpdates come in
  useEffect(() => {
    if (Array.isArray(jobUpdates) && jobUpdates.length > 0) {
      const newNotifications = jobUpdates.map((item) => ({
        id: item.jobId,
        text: item.jobId,
        read: false,
        date: format(new Date(), "HH:mm dd MMM"),
      }));

      const mergedNotifications = [
        ...notifications,
        ...newNotifications,
      ].reduce((acc, curr) => {
        if (!acc.some((n) => n.id === curr.id)) {
          acc.push(curr);
        }
        return acc;
      }, []);

      localStorage.setItem(
        "notifications",
        JSON.stringify(mergedNotifications)
      );
      setNotifications(mergedNotifications);
    }
  }, [jobUpdates]);

  const [unreadNotifications, setUnreadNotifications] = useState([]);

  // Set unread notifications (excluding deleted ones)
  useEffect(() => {
    setUnreadNotifications(notifications.filter((n) => !n.read && !n.deleted));
  }, [notifications]);

  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const markAsRead = (id) => {
    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    localStorage.setItem("notifications", JSON.stringify(updatedNotifications));
    setUnreadNotifications(
      updatedNotifications.filter((n) => !n.read && !n.deleted)
    );
  };

  const removeNotification = (id, event) => {
    event.stopPropagation();
    const updatedNotifications = notifications.filter((n) => n.id !== id);
    setNotifications(updatedNotifications);
    localStorage.setItem("notifications", JSON.stringify(updatedNotifications));
    setUnreadNotifications(
      updatedNotifications.filter((n) => !n.read && !n.deleted)
    );
  };

  const open = Boolean(anchorEl);
  const id = open ? "notification-popover" : undefined;

  const swipeTransition = {
    duration: 0.5,
    ease: "easeInOut",
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
    setSnackbarMessage({
      message: "",
      link: "",
      jobId: "",
    });
  };

  return (
    <Box>
      <IconButton
        sx={{
          width: 36,
          height: 36,
          borderRadius: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(255,255,255,0.3)",
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(10px)",
          color: "primary.contrastText",
          transition: "all 0.3s ease",
          "&:hover": {
            backgroundColor: "rgba(255,255,255,0.2)",
            transform: "translateY(-2px)",
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
            borderColor: "rgba(255,255,255,0.5)",
          },
        }}
        aria-describedby={id}
        onClick={handleClick}
      >
        <Badge
          badgeContent={unreadNotifications.length}
          sx={{ color: "primary.contrastText" }}
          color="secondary"
          max={10}
        >
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          component: motion.div,
          initial: { opacity: 0, scale: 0.8 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.8 },
          transition: { duration: 0.3 },
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{
            duration: 0.6,
            ease: [0.25, 0.8, 0.25, 1],
          }}
          style={{ padding: "5px" }}
        >
          <Box sx={{ width: 360, height: 360, p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Notifications
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              {notifications.filter((n) => !n.deleted).length > 0 ? (
                notifications
                  .filter((notification) => !notification.deleted)
                  .map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -150 }}
                      transition={swipeTransition}
                    >
                      <ListItem
                        key={notification.id}
                        sx={{
                          backgroundColor: notification.read
                            ? "background.paper"
                            : "action.selected",
                          mb: 1,
                          borderRadius: 1,
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          if (!notification.read) {
                            markAsRead(notification.id);
                          }
                        }}
                      >
                        <ListItemText
                          primary={
                            <Typography
                              variant="body2"
                              sx={{
                                textOverflow: "ellipsis",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                                maxWidth: "100%",
                              }}
                            >
                              {!notification.read && (
                                <CircleIcon color="success" fontSize="1em" />
                              )}

                              {notification.text}
                            </Typography>
                          }
                          secondary={`${
                            notification.read ? "Read" : "Unread"
                          } - ${notification.date}`}
                        />
                        <IconButton
                          onClick={(event) =>
                            removeNotification(notification.id, event)
                          }
                        >
                          <Close />
                        </IconButton>
                      </ListItem>
                    </motion.div>
                  ))
              ) : (
                <ListItem>
                  <ListItemText primary="No new notifications" />
                </ListItem>
              )}
            </List>
          </Box>
        </motion.div>
      </Popover>
      <Snackbar
        open={openSnackbar}
        autoHideDuration={9000}
        onClose={handleCloseSnackbar}
        message={
          <Box>
            <Typography>
              {" "}
              {snackbarMessage.message}{" "}
              <Link
                target="_blank"
                rel="noopener"
                href={`${url_mongo}/downloadFile/${snackbarMessage.link}/?jobId=${snackbarMessage.jobId}`}
                sx={{ textDecoration: "none", color: "primary.contrastText" }}
              >
                <GetAppIcon />
              </Link>
            </Typography>
          </Box>
        }
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      />
    </Box>
  );
};

export default Notifications;
