import PropTypes from "prop-types";
import {
  Modal,
  Box,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  useTheme,
  Chip,
  Button,
  Snackbar,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
  Avatar,
  Paper,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PauseCircleIcon from "@mui/icons-material/PauseCircle";
import { motion } from "framer-motion";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import { URL_JOB_SERVER } from "../../constants/baseUrl";
import axiosInstanceJobServer from "../../../axiosJobServer";
import { useState } from "react";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DescriptionIcon from "@mui/icons-material/Description";
import TerminalIcon from "@mui/icons-material/Terminal";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import DoneIcon from "@mui/icons-material/Done";
import SettingsIcon from "@mui/icons-material/Settings";
import ConfirmClusterRunDialog from "./ConfirmClusterRunDialog";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import { TASK_STATUS_COLORS, BACKGROUND_COLORS } from "../../constants/colors";

const msgs = [
  "Hold tight, your cluster is cooking... 🍳🔥",
  "Processing spells are being cast... 🪤✨",
];

const statusIconMap = {
  completed: <CheckCircleIcon sx={{ color: TASK_STATUS_COLORS.completed }} />,
  failed: <ErrorIcon sx={{ color: TASK_STATUS_COLORS.rejected }} />,
  halted: <PauseCircleIcon sx={{ color: TASK_STATUS_COLORS.on_hold }} />,
};

const clientDetailsMock = [
  { clientId: "REDEM", clientName: "REDHILL ASIA EMIRATES" },
  { clientId: "AMAZONLEAD", clientName: "Amazon Leadership" },
  { clientId: "AMZIN", clientName: "AMAZON INDIA" },
  {
    clientId: "AMAZONDEV",
    clientName: "AMAZON DEVICES AND SERVICES",
  },
];

const clientMap = Object.fromEntries(
  clientDetailsMock.map(({ clientId, clientName }) => [clientId, clientName])
);

const getClientName = (clientId) => clientMap[clientId] || "All Clients";

const StatsModal = ({ open, onClose, clientId, dateCriteria }) => {
  const theme = useTheme();

  const [state, setState] = useState({ loading: false, statsLoading: false });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });
  const [statDate, setStatDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  const [stats, setStats] = useState([]);
  const [confirmCluster, setConfirmCluster] = useState(false);

  const fetchStats = async () => {
    try {
      setState((prev) => ({ ...prev, statsLoading: true }));
      const params = {
        clientId,
        date: statDate,
      };
      const response = await axiosInstanceJobServer.get(
        `${URL_JOB_SERVER}/aiMailerLogs`,
        { params }
      );

      // Sort clusters in each result item
      const sortedResult = response.data.result.map((item) => ({
        ...item,
        clusters: [...item.clusters].sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        ),
      }));

      setStats(sortedResult);
    } catch (error) {
      console.error("Error fetching stats:", error);
      return [];
    } finally {
      setState((prev) => ({ ...prev, statsLoading: false }));
    }
  };

  const onClick = async () => {
    if (!clientId) {
      setSnackbar({
        open: true,
        message: "No client. No email magic, please select client.",
        severity: "warning",
      });
      return;
    }
    try {
      const randomMsg = msgs[Math.floor(Math.random() * msgs.length)];
      setSnackbar({ open: true, message: randomMsg, severity: "info" });
      setState((prev) => ({ ...prev, loading: true }));
      const params = { clientId, clusterHours: dateCriteria };
      await axiosInstanceJobServer.get(`${URL_JOB_SERVER}/processMail`, {
        params,
      });
    } catch {
      setSnackbar({
        open: true,
        message: "Oops, the processing fairy tripped! 🧚‍♂️❌",
        severity: "error",
      });
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
      setConfirmCluster(false);
    }
  };

  const BarIcon = () => (
    <BarChartRoundedIcon
      sx={{ color: theme.palette.primary.main, fontSize: 26 }}
    />
  );

  return (
    <Box>
      <Modal open={open} onClose={onClose}>
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.95, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 100 }}
          transition={{ type: "spring", duration: 0.5 }}
          sx={{
            maxWidth: "85%",
            maxHeight: "90vh",
            m: "auto",
            mt: 5,
            p: 4,
            borderRadius: 4,
            overflow: "auto",
            backgroundColor:
              theme.palette.mode === "dark" ? BACKGROUND_COLORS.darkPaper : BACKGROUND_COLORS.white,
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              display="flex"
              alignItems="center"
              gap={1}
            >
              <BarIcon />
              Cluster Statistics -{" "}
              <span style={{ color: theme.palette.primary.main }}>
                {getClientName(clientId)}
              </span>
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BaseDatePicker
                label={"Date"}
                onChange={(value) => setStatDate(value)}
                value={statDate}
                showTime={false}
                size="small"
              />

              <Button
                variant="outlined"
                onClick={fetchStats}
                startIcon={<BarIcon />}
                disabled={state.loading}
              >
                Refresh Stats
              </Button>
              <Button
                // size="small"
                variant="outlined"
                onClick={() => setConfirmCluster(true)}
                disabled={state.loading}
                startIcon={<SettingsIcon />}
              >
                Process Cluster
              </Button>
              <IconButton onClick={onClose}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {!stats.length ? (
            <Typography variant="subtitle1" textAlign="center">
              No Rows
            </Typography>
          ) : state.statsLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                ⏳ Fetching cluster data...
              </Typography>
            </Box>
          ) : (
            stats.map((stat) => (
              <Accordion key={stat._id} defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                      {getClientName(stat.clientId).charAt(0)}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {getClientName(stat.clientId)}
                    </Typography>
                    <Chip
                      label={`Clusters: ${stat.clusters.length}`}
                      color="primary"
                      size="small"
                    />
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          <TerminalIcon
                            fontSize="small"
                            sx={{ verticalAlign: "middle" }}
                          />{" "}
                          Cluster ID
                        </TableCell>
                        <TableCell>
                          <CheckCircleIcon
                            fontSize="small"
                            sx={{
                              verticalAlign: "middle",
                              color: "success.main",
                            }}
                          />{" "}
                          Status
                        </TableCell>
                        <TableCell>
                          <AccessTimeIcon
                            fontSize="small"
                            sx={{ verticalAlign: "middle", color: "info.main" }}
                          />{" "}
                          Timestamp
                        </TableCell>
                        <TableCell>
                          <DescriptionIcon
                            fontSize="small"
                            sx={{
                              verticalAlign: "middle",
                              color: "text.secondary",
                            }}
                          />{" "}
                          Logs
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stat.clusters.map((cluster) => (
                        <TableRow key={cluster.id} hover>
                          <TableCell>
                            <Typography variant="body2" color="text.primary">
                              {cluster.id}
                            </Typography>
                          </TableCell>
                          <TableCell>{statusIconMap[cluster.status]}</TableCell>
                          <TableCell>
                            {new Date(cluster.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Paper
                              variant="outlined"
                              sx={{
                                p: 1.5,
                                background:
                                  theme.palette.mode === "dark"
                                    ? BACKGROUND_COLORS.dark
                                    : BACKGROUND_COLORS.paper,
                                borderLeft: `4px solid ${theme.palette.primary.main}`,
                                fontFamily: "monospace",
                              }}
                            >
                              <List dense disablePadding>
                                {cluster.logs.map((log, i) => {
                                  let icon = (
                                    <InsertDriveFileIcon color="action" />
                                  );
                                  if (log.includes("Inserted"))
                                    icon = (
                                      <ArrowDownwardIcon
                                        sx={{ color: TASK_STATUS_COLORS.completed }}
                                      />
                                    );
                                  else if (log.includes("Skipped"))
                                    icon = (
                                      <ArrowUpwardIcon
                                        sx={{ color: TASK_STATUS_COLORS.on_hold }}
                                      />
                                    );
                                  else if (log.includes("Loaded"))
                                    icon = <DoneIcon sx={{ color: TASK_STATUS_COLORS.under_review }} />;
                                  else if (
                                    log.includes("Applied") ||
                                    log.includes("processing")
                                  )
                                    icon = (
                                      <InfoOutlinedIcon
                                        sx={{ color: TASK_STATUS_COLORS.closed }}
                                      />
                                    );

                                  return (
                                    <ListItem
                                      key={i}
                                      disableGutters
                                      sx={{ py: 0.5 }}
                                    >
                                      <ListItemIcon sx={{ minWidth: 28 }}>
                                        {icon}
                                      </ListItemIcon>
                                      <ListItemText
                                        primary={
                                          <Typography
                                            variant="caption"
                                            color="text.secondary"
                                          >
                                            {log}
                                          </Typography>
                                        }
                                      />
                                    </ListItem>
                                  );
                                })}
                              </List>
                            </Paper>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </AccordionDetails>
              </Accordion>
            ))
          )}
        </Box>
      </Modal>
      <ConfirmClusterRunDialog
        open={confirmCluster}
        onClose={() => setConfirmCluster(false)}
        onConfirm={onClick}
      />
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

StatsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  clientId: PropTypes.string.isRequired,
  stats: PropTypes.array.isRequired,
  dateCriteria: PropTypes.number.isRequired,
};

export default StatsModal;
