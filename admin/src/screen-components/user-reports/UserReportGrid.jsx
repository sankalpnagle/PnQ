import PropTypes from "prop-types";
import React, { useMemo } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Button,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import DailyBreakdownTable from "./DailyBreakdownTable";

// Format bucket timestamp -> readable label
const formatBucketLabel = (bucket) =>
  bucket ? bucket.replace("T", " ").slice(0, 16) : "";

// Normalize backend data
const normalizeQC1 = (reports, qcType = "qc1") => {
  if (!reports || typeof reports !== "object") return [];

  const users = {};

  const accumulate = (arr, type) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((u) => {
      const name = u.user || "Unknown";
      if (!users[name])
        users[name] = {
          user: name,
          buckets: {},
          total: 0,
          copy: 0,
          netTotal: 0,
        };

      (u.timeBuckets || []).forEach((b) => {
        const bucket = b.bucket;
        if (!users[name].buckets[bucket])
          users[name].buckets[bucket] = { print: 0, online: 0 };

        const cnt = Number(b.count || 0);
        users[name].buckets[bucket][type] += cnt;
        users[name].total += cnt;
      });

      if (u.copyCount) {
        users[name].copy = Number(u.copyCount);
      }

      users[name].netTotal = users[name].total - (users[name].copy || 0);
    });
  };

  // Dynamic keys based on qcType
  accumulate(reports[`${qcType}-print`]?.result, "print");
  accumulate(reports[`${qcType}-online`]?.result, "online");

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

const UserReportTable = ({
  reports = {},
  reportType = "both",
  qcType = "qc1",
  selectedUser = [],
}) => {
  const rows = useMemo(() => normalizeQC1(reports, qcType), [reports, qcType]);

  // Collect buckets (sorted)
  const bucketList = useMemo(() => {
    const bucketSet = new Set();
    rows.forEach((u) =>
      Object.keys(u.buckets || {}).forEach((b) => bucketSet.add(b))
    );
    return Array.from(bucketSet).sort((a, b) => new Date(a) - new Date(b));
  }, [rows]);

  // Determine which columns to display based on reportType
  const showPrint = reportType === "both" || reportType === "print";
  const showOnline = reportType === "both" || reportType === "online";
  const colSpanPerBucket = (showPrint ? 1 : 0) + (showOnline ? 1 : 0);

  // Calculate summary statistics
  const summary = useMemo(() => calculateSummary(rows), [rows]);

  // Sort users by net total (descending), then by name
  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (b.netTotal !== a.netTotal) return b.netTotal - a.netTotal;
      return a.user.localeCompare(b.user);
    });
  }, [rows]);

  const topUser = sortedRows[0]?.user;

  // Excel export
  const exportToExcel = () => {
    const header = ["User"];
    bucketList.forEach((b) => {
      if (showPrint) header.push(`${formatBucketLabel(b)} - Print`);
      if (showOnline) header.push(`${formatBucketLabel(b)} - Online`);
    });
    header.push("Copy");
    header.push("Total");

    const data = sortedRows.map((u) => {
      const row = [u.user];
      bucketList.forEach((b) => {
        const val = u.buckets[b] || { print: 0, online: 0 };
        if (showPrint) row.push(val.print);
        if (showOnline) row.push(val.online);
      });
      row.push(u.copy || 0);
      row.push(u.netTotal || 0);
      return row;
    });

    const ws = XLSX.utils.aoa_to_sheet([header, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "QC1 Report");
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      "QC1_Report.xlsx"
    );
  };

  if (!rows.length) {
    return (
      <Box p={2}>
        <Typography>No data available</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Paper
        variant="outlined"
        sx={{ display: "flex", justifyContent: "end", mb: 1 }}
      >
        <Button startIcon={<FileDownloadIcon />} onClick={exportToExcel}>
          Export
        </Button>
      </Paper>

      <TableContainer component={Paper} sx={{ overflowX: "auto" }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                rowSpan={3}
                sx={{
                  fontWeight: 700,
                  position: "sticky",
                  left: 0,
                  zIndex: 2,
                }}
              >
                User
              </TableCell>
              <TableCell rowSpan={3} sx={{ fontWeight: 700 }}>
                Total
              </TableCell>
              <TableCell
                align="center"
                colSpan={bucketList.length * colSpanPerBucket}
                sx={{ fontWeight: 700 }}
              >
                QC1
              </TableCell>
              <TableCell rowSpan={3} sx={{ fontWeight: 700 }}>
                Copy
              </TableCell>
            </TableRow>

            {/* Bucket headers */}
            <TableRow>
              {bucketList.map((bucket) => (
                <TableCell
                  key={bucket}
                  align="center"
                  colSpan={colSpanPerBucket}
                  sx={{ fontWeight: 600 }}
                >
                  {formatBucketLabel(bucket)}
                </TableCell>
              ))}
            </TableRow>

            {/* Subcolumns row */}
            <TableRow>
              {bucketList.flatMap((bucket) => {
                const subCols = [];
                if (showPrint)
                  subCols.push(
                    <TableCell
                      key={`${bucket}-Print`}
                      align="center"
                      sx={{ fontSize: "0.85rem", fontWeight: 500, width: 70 }}
                    >
                      Print
                    </TableCell>
                  );
                if (showOnline)
                  subCols.push(
                    <TableCell
                      key={`${bucket}-Online`}
                      align="center"
                      sx={{ fontSize: "0.85rem", fontWeight: 500, width: 70 }}
                    >
                      Online
                    </TableCell>
                  );
                return subCols;
              })}
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedRows.map((u) => (
              <TableRow key={u.user}>
                {/* User */}
                <TableCell
                  component="th"
                  scope="row"
                  sx={(theme) => ({
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    position: "sticky",
                    left: 0,
                    backgroundColor: theme.palette.background.paper,
                    zIndex: 1,
                  })}
                >
                  {u.user}
                  {u.user === topUser && (
                    <EmojiEventsIcon
                      fontSize="small"
                      color="warning"
                      sx={{ ml: 0.5, verticalAlign: "middle" }}
                    />
                  )}
                </TableCell>

                {/* Net Total */}
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  {u.netTotal ?? "00"}
                </TableCell>

                {/* Buckets */}
                {bucketList.map((bucket) => {
                  const b = u.buckets[bucket] || { print: 0, online: 0 };
                  return (
                    <React.Fragment key={`${u.user}-${bucket}`}>
                      {showPrint && (
                        <TableCell
                          align="center"
                          sx={{
                            width: 70,
                            color: (b.print || 0) < 10 ? "orange" : "inherit",
                            fontWeight: (b.print || 0) < 10 ? "bold" : "normal",
                          }}
                        >
                          {b.print || "00"}
                        </TableCell>
                      )}
                      {showOnline && (
                        <TableCell
                          align="center"
                          sx={{
                            width: 70,
                            color: (b.online || 0) < 10 ? "orange" : "inherit",
                            fontWeight:
                              (b.online || 0) < 10 ? "bold" : "normal",
                          }}
                        >
                          {b.online || "00"}
                        </TableCell>
                      )}
                    </React.Fragment>
                  );
                })}

                {/* Copy column */}
                <TableCell align="center" sx={{ fontWeight: 600 }}>
                  {u.copy ?? "00"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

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
    </Box>
  );
};

UserReportTable.propTypes = {
  reports: PropTypes.object,
  reportType: PropTypes.string, // "both" | "print" | "online"
  qcType: PropTypes.string, // "qc1" | "qc2" | "qcp"
  selectedUser: PropTypes.arrayOf(PropTypes.string),
};

export default UserReportTable;
