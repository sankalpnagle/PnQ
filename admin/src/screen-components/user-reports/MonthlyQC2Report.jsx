import PropTypes from "prop-types";
import React, { useMemo, useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Stack,
  CircularProgress,
  Tooltip,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import DayWiseBucketBreakdown from "./DayWiseBucketBreakdown";
import MonthlyQC2Table from "./MonthlyQC2Table";
import DailyBreakdownTable from "./DailyBreakdownTable";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { format } from "date-fns";

// Format bucket timestamp -> readable label
// Show date in "dd MMM" format (e.g., "01 DEC")
const formatBucketLabel = (bucket) => {
  if (!bucket) return "";
  try {
    const date = new Date(bucket);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      // If invalid date, try to extract from string format "2025-12-01T10:30:00"
      const dayMatch = bucket.match(/-(\d{2})T/);
      const monthMatch = bucket.match(/-(\d{2})-(\d{2})T/);
      if (dayMatch && monthMatch) {
        // Create a date object to get month abbreviation
        const year = parseInt(bucket.substring(0, 4));
        const month = parseInt(monthMatch[1]) - 1; // Month is 0-indexed
        const day = parseInt(dayMatch[1]);
        const dateObj = new Date(year, month, day);
        return format(dateObj, "dd MMM").toUpperCase();
      }
      return bucket.replace("T", " ").slice(0, 16);
    }
    // Show date in "dd MMM" format (e.g., "01 DEC")
    return format(date, "dd MMM").toUpperCase();
  } catch (error) {
    // Fallback: try to extract day and month from string
    const dayMatch = bucket.match(/-(\d{2})T/);
    const monthMatch = bucket.match(/-(\d{2})-(\d{2})T/);
    if (dayMatch && monthMatch) {
      try {
        const year = parseInt(bucket.substring(0, 4));
        const month = parseInt(monthMatch[1]) - 1;
        const day = parseInt(dayMatch[1]);
        const dateObj = new Date(year, month, day);
        return format(dateObj, "dd MMM").toUpperCase();
      } catch (e) {
        return bucket.replace("T", " ").slice(0, 16);
      }
    }
    return bucket.replace("T", " ").slice(0, 16);
  }
};

// Normalize backend data for QC2
const normalizeQC2 = (reports) => {
  if (!reports || typeof reports !== "object") return [];

  const users = {};

  const accumulate = (arr, type) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((u) => {
      const name = u.user || "Unknown";
      if (!users[name]) {
        users[name] = {
          user: name,
          buckets: {},
          total: 0,
          copy: 0,
          netTotal: 0,
          printTotal: 0,
          onlineTotal: 0,
        };
      }

      (u.timeBuckets || []).forEach((b) => {
        const bucket = b.bucket;
        if (!users[name].buckets[bucket]) {
          users[name].buckets[bucket] = { print: 0, online: 0 };
        }

        const cnt = Number(b.count || 0);
        users[name].buckets[bucket][type] += cnt;
        users[name].total += cnt;
        users[name][`${type}Total`] += cnt;
      });

      if (u.copyCount) {
        users[name].copy = Number(u.copyCount);
      }

      users[name].netTotal = users[name].total - (users[name].copy || 0);
    });
  };

  accumulate(reports["qc2-print"]?.result, "print");
  accumulate(reports["qc2-online"]?.result, "online");

  return Object.values(users);
};

// Calculate summary statistics
const calculateSummary = (rows) => {
  const summary = {
    totalUsers: rows.length,
    totalArticles: 0,
    totalCopy: 0,
    totalNet: 0,
    totalPrint: 0,
    totalOnline: 0,
    avgPerUser: 0,
    topPerformer: null,
    lowestPerformer: null,
  };

  if (rows.length === 0) return summary;

  rows.forEach((u) => {
    summary.totalArticles += u.total || 0;
    summary.totalCopy += u.copy || 0;
    summary.totalNet += u.netTotal || 0;
    summary.totalPrint += u.printTotal || 0;
    summary.totalOnline += u.onlineTotal || 0;
  });

  summary.avgPerUser =
    summary.totalUsers > 0
      ? Math.round(summary.totalNet / summary.totalUsers)
      : 0;

  const sortedByNet = [...rows].sort((a, b) => b.netTotal - a.netTotal);
  summary.topPerformer = sortedByNet[0] || null;
  summary.lowestPerformer = sortedByNet[sortedByNet.length - 1] || null;

  return summary;
};

// Get all unique buckets from all users
const getAllBuckets = (rows) => {
  const bucketSet = new Set();
  rows.forEach((u) =>
    Object.keys(u.buckets || {}).forEach((b) => bucketSet.add(b))
  );
  return Array.from(bucketSet).sort((a, b) => new Date(a) - new Date(b));
};

// Group buckets by day for a single user
const groupBucketsByDay = (bucketList, userBuckets) => {
  const dayMap = {};

  bucketList.forEach((bucket) => {
    try {
      const date = new Date(bucket);
      let day;
      let dayLabel;
      if (isNaN(date.getTime())) {
        const dayMatch = bucket.match(/-(\d{2})T/);
        const monthMatch = bucket.match(/-(\d{2})-(\d{2})T/);
        if (dayMatch && monthMatch) {
          day = dayMatch[1];
          // Create date object for formatting
          const year = parseInt(bucket.substring(0, 4));
          const month = parseInt(monthMatch[1]) - 1;
          const dayNum = parseInt(dayMatch[1]);
          const dateObj = new Date(year, month, dayNum);
          dayLabel = format(dateObj, "dd MMM").toUpperCase();
        } else if (dayMatch) {
          day = dayMatch[1];
          dayLabel = day;
        } else {
          return;
        }
      } else {
        day = format(date, "dd");
        dayLabel = format(date, "dd MMM").toUpperCase();
      }

      if (!dayMap[day]) {
        dayMap[day] = {
          day,
          dayLabel,
          buckets: [],
          totalPrint: 0,
          totalOnline: 0,
          total: 0,
        };
      }

      // Get bucket data for this user
      const b = userBuckets[bucket] || { print: 0, online: 0 };
      const bucketPrint = b.print || 0;
      const bucketOnline = b.online || 0;
      const bucketTotal = bucketPrint + bucketOnline;

      dayMap[day].buckets.push({
        bucket,
        print: bucketPrint,
        online: bucketOnline,
        total: bucketTotal,
      });

      dayMap[day].totalPrint += bucketPrint;
      dayMap[day].totalOnline += bucketOnline;
      dayMap[day].total += bucketTotal;
    } catch (error) {
      console.error("Error processing bucket:", bucket, error);
    }
  });

  return Object.values(dayMap).sort(
    (a, b) => parseInt(a.day) - parseInt(b.day)
  );
};

const MonthlyQC2Report = ({
  reports = {},
  reportType = "both",
  loading = false,
  selectedUser = [],
}) => {
  const rows = useMemo(() => normalizeQC2(reports), [reports]);
  const summary = useMemo(() => calculateSummary(rows), [rows]);
  const bucketList = useMemo(() => getAllBuckets(rows), [rows]);

  // Get top performer (highest net total)
  const topPerformer = useMemo(() => {
    if (rows.length === 0) return null;
    const sorted = [...rows].sort((a, b) => b.netTotal - a.netTotal);
    return sorted[0];
  }, [rows]);

  // Set default selected user to top performer (for Monthly Breakdown dropdown)
  const [selectedUserForBreakdown, setSelectedUserForBreakdown] = useState("");
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Update selected user to top performer when data loads (only on initial load)
  useEffect(() => {
    if (topPerformer && isInitialLoad) {
      setSelectedUserForBreakdown(topPerformer.user);
      setIsInitialLoad(false);
    }
  }, [topPerformer, isInitialLoad]);

  // Get selected user's data (for Monthly Breakdown dropdown)
  const selectedUserData = useMemo(() => {
    if (!selectedUserForBreakdown) return null;
    return rows.find((r) => r.user === selectedUserForBreakdown);
  }, [selectedUserForBreakdown, rows]);

  // Group buckets by day for selected user
  const userDailyBreakdown = useMemo(() => {
    if (!selectedUserData) return [];
    return groupBucketsByDay(bucketList, selectedUserData.buckets);
  }, [bucketList, selectedUserData]);

  const showPrint = reportType === "both" || reportType === "print";
  const showOnline = reportType === "both" || reportType === "online";
  const colSpanPerBucket = (showPrint ? 1 : 0) + (showOnline ? 1 : 0);

  // Sort users by net total (descending)
  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (b.netTotal !== a.netTotal) return b.netTotal - a.netTotal;
      return a.user.localeCompare(b.user);
    });
  }, [rows]);

  // Excel export
  const exportToExcel = () => {
    const header = ["User"];
    bucketList.forEach((b) => {
      if (showPrint) header.push(`${formatBucketLabel(b)} - Print`);
      if (showOnline) header.push(`${formatBucketLabel(b)} - Online`);
    });
    header.push("Print Total");
    header.push("Online Total");
    header.push("Copy");
    header.push("Total");
    header.push("Net Total");

    const data = sortedRows.map((u) => {
      const row = [u.user];
      bucketList.forEach((b) => {
        const val = u.buckets[b] || { print: 0, online: 0 };
        if (showPrint) row.push(val.print);
        if (showOnline) row.push(val.online);
      });
      row.push(u.printTotal || 0);
      row.push(u.onlineTotal || 0);
      row.push(u.copy || 0);
      row.push(u.total || 0);
      row.push(u.netTotal || 0);
      return row;
    });

    // Add summary row
    const summaryRow = ["SUMMARY"];
    bucketList.forEach(() => {
      if (showPrint) summaryRow.push("");
      if (showOnline) summaryRow.push("");
    });
    summaryRow.push(summary.totalPrint);
    summaryRow.push(summary.totalOnline);
    summaryRow.push(summary.totalCopy);
    summaryRow.push(summary.totalArticles);
    summaryRow.push(summary.totalNet);

    const ws = XLSX.utils.aoa_to_sheet([header, ...data, summaryRow]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "QC2 Monthly Report");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      `QC2_Monthly_Report_${format(new Date(), "yyyy-MM")}.xlsx`
    );
  };

  if (loading) {
    return (
      <Box p={4} display="flex" justifyContent="center" alignItems="center">
        <CircularProgress />
      </Box>
    );
  }

  if (!rows.length) {
    return (
      <Box p={2}>
        <Typography variant="h6" color="text.secondary">
          No data available for the selected period
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Total Net Articles
              </Typography>
              <Typography variant="h4" fontWeight={700} color="primary">
                {summary.totalNet.toLocaleString()}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Avg: {summary.avgPerUser.toLocaleString()} per user
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Total Articles
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                {summary.totalArticles.toLocaleString()}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip
                  label={`Print: ${summary.totalPrint}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  label={`Online: ${summary.totalOnline}`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Active Users
              </Typography>
              <Typography variant="h4" fontWeight={700} color="success.main">
                {summary.totalUsers}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                {summary.topPerformer && (
                  <>
                    Top: {summary.topPerformer.user} (
                    {summary.topPerformer.netTotal})
                  </>
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" gutterBottom>
                Copy Articles
              </Typography>
              <Typography variant="h4" fontWeight={700} color="warning.main">
                {summary.totalCopy.toLocaleString()}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                {summary.totalArticles > 0
                  ? `${(
                      (summary.totalCopy / summary.totalArticles) *
                      100
                    ).toFixed(1)}% of total`
                  : "0%"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Export Button */}
      <Paper
        variant="outlined"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          p: 1.5,
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          QC2 Monthly Performance Report
        </Typography>
        <Button
          variant="contained"
          startIcon={<FileDownloadIcon />}
          onClick={exportToExcel}
          size="small"
        >
          Export to Excel
        </Button>
      </Paper>

      {/* Main Content: Table and Monthly Breakdown */}
      <Grid container spacing={2}>
        {/* Left Side - Summary Table */}
        <Grid item xs={12} md={8}>
          <MonthlyQC2Table sortedRows={sortedRows} summary={summary} />
        </Grid>

        {/* Right Side - Monthly Breakdown by User */}
        <Grid item xs={12} md={4}>
          <Paper
            variant="outlined"
            sx={{ p: 2, maxHeight: "70vh", overflowY: "auto" }}
          >
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Monthly Breakdown
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {/* User Dropdown */}
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel id="user-select-label">Select User</InputLabel>
              <Select
                labelId="user-select-label"
                id="user-select"
                value={selectedUserForBreakdown}
                label="Select User"
                onChange={(e) => setSelectedUserForBreakdown(e.target.value)}
              >
                <MenuItem value="">
                  <em>All Users</em>
                </MenuItem>
                {rows.map((row) => (
                  <MenuItem key={row.user} value={row.user}>
                    {row.user}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* User-wise Daily Breakdown */}
            {selectedUserForBreakdown ? (
              selectedUserData ? (
                <Stack spacing={1.5}>
                  <Card
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      backgroundColor: "primary.light",
                      color: "primary.contrastText",
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700}>
                      {selectedUserData.user}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                      {showPrint && (
                        <Chip
                          label={`Print: ${selectedUserData.printTotal || 0}`}
                          size="small"
                          sx={{
                            backgroundColor: "rgba(255,255,255,0.2)",
                            color: "inherit",
                          }}
                        />
                      )}
                      {showOnline && (
                        <Chip
                          label={`Online: ${selectedUserData.onlineTotal || 0}`}
                          size="small"
                          sx={{
                            backgroundColor: "rgba(255,255,255,0.2)",
                            color: "inherit",
                          }}
                        />
                      )}
                      <Chip
                        label={`Total: ${selectedUserData.netTotal || 0}`}
                        size="small"
                        sx={{
                          backgroundColor: "rgba(255,255,255,0.2)",
                          color: "inherit",
                          fontWeight: 700,
                        }}
                      />
                    </Stack>
                  </Card>
                  {userDailyBreakdown.map((dayData) => (
                    <Tooltip
                      key={dayData.day}
                      title={
                        <Box sx={{ p: 1 }}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            gutterBottom
                          >
                            {dayData.dayLabel || `Day ${dayData.day}`} - Bucket
                            Details
                          </Typography>
                          <Stack
                            spacing={0.5}
                            sx={{ maxHeight: 300, overflowY: "auto" }}
                          >
                            {dayData.buckets.map((bucket, idx) => (
                              <Box key={idx} sx={{ fontSize: "0.75rem" }}>
                                <Typography
                                  variant="caption"
                                  component="span"
                                  sx={{ fontWeight: 600 }}
                                >
                                  {formatBucketLabel(bucket.bucket)}:
                                </Typography>
                                {showPrint && (
                                  <Typography
                                    variant="caption"
                                    component="span"
                                    sx={{ ml: 0.5, color: "primary.light" }}
                                  >
                                    P: {bucket.print}
                                  </Typography>
                                )}
                                {showOnline && (
                                  <Typography
                                    variant="caption"
                                    component="span"
                                    sx={{ ml: 0.5, color: "secondary.light" }}
                                  >
                                    O: {bucket.online}
                                  </Typography>
                                )}
                                <Typography
                                  variant="caption"
                                  component="span"
                                  sx={{ ml: 0.5, fontWeight: 600 }}
                                >
                                  Total: {bucket.total}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                          <Divider sx={{ my: 1 }} />
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 600 }}
                          >
                            Day Total: {dayData.total} ({dayData.totalPrint}{" "}
                            Print, {dayData.totalOnline} Online)
                          </Typography>
                        </Box>
                      }
                      arrow
                      placement="left"
                    >
                      <Card
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          cursor: "pointer",
                          transition: "all 0.2s",
                          "&:hover": {
                            backgroundColor: "action.hover",
                            boxShadow: 2,
                            transform: "translateX(-4px)",
                          },
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Typography variant="subtitle2" fontWeight={600}>
                            {dayData.dayLabel || `Day ${dayData.day}`}
                          </Typography>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                          >
                            {showPrint && (
                              <Chip
                                label={`P: ${dayData.totalPrint}`}
                                size="small"
                                color="primary"
                                variant="outlined"
                                sx={{ fontSize: "0.7rem", height: 20 }}
                              />
                            )}
                            {showOnline && (
                              <Chip
                                label={`O: ${dayData.totalOnline}`}
                                size="small"
                                color="secondary"
                                variant="outlined"
                                sx={{ fontSize: "0.7rem", height: 20 }}
                              />
                            )}
                            <Typography
                              variant="body2"
                              fontWeight={700}
                              color="primary"
                            >
                              {dayData.total}
                            </Typography>
                          </Stack>
                        </Stack>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ mt: 0.5, display: "block" }}
                        >
                          {dayData.buckets.length} time bucket
                          {dayData.buckets.length !== 1 ? "s" : ""}
                        </Typography>
                      </Card>
                    </Tooltip>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  User data not found
                </Typography>
              )
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textAlign: "center", py: 2 }}
              >
                Please select a user to view monthly breakdown
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Daily Breakdown Table - Full Width */}
      <DailyBreakdownTable
        sortedRows={
          selectedUser.length === 1
            ? sortedRows.filter((row) => row.user === selectedUser[0])
            : sortedRows
        }
        bucketList={bucketList}
        showPrint={showPrint}
        showOnline={showOnline}
        summary={summary}
        colSpanPerBucket={colSpanPerBucket}
      />

      {/* Day-wise Bucket Breakdown Component */}
      {selectedUserForBreakdown && selectedUserData && (
        <Box sx={{ mt: 3 }}>
          <DayWiseBucketBreakdown
            bucketList={bucketList}
            userBuckets={selectedUserData.buckets}
            showPrint={showPrint}
            showOnline={showOnline}
          />
        </Box>
      )}
    </Box>
  );
};

MonthlyQC2Report.propTypes = {
  reports: PropTypes.object,
  reportType: PropTypes.string, // "both" | "print" | "online"
  loading: PropTypes.bool,
  selectedUser: PropTypes.arrayOf(PropTypes.string),
};

export default MonthlyQC2Report;
