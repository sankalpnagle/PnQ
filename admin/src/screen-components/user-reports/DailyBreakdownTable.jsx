import PropTypes from "prop-types";
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
} from "@mui/material";
import { format } from "date-fns";
import { BACKGROUND_COLORS } from "../../constants/colors";

// Format bucket timestamp -> readable label
const formatBucketLabel = (bucket) => {
  if (!bucket) return "";
  try {
    const date = new Date(bucket);
    if (isNaN(date.getTime())) {
      const timeMatch = bucket.match(/T(\d{2}):(\d{2})/);
      const dayMatch = bucket.match(/-(\d{2})T/);
      if (dayMatch && timeMatch) {
        return `${dayMatch[1]} ${timeMatch[1]}:${timeMatch[2]}`;
      }
      return bucket.replace("T", " ").slice(0, 16);
    }
    const day = format(date, "dd");
    const time = format(date, "HH:mm");
    return `${day} ${time}`;
  } catch (error) {
    const timeMatch = bucket.match(/T(\d{2}):(\d{2})/);
    const dayMatch = bucket.match(/-(\d{2})T/);
    if (dayMatch && timeMatch) {
      return `${dayMatch[1]} ${timeMatch[1]}:${timeMatch[2]}`;
    }
    return bucket.replace("T", " ").slice(0, 16);
  }
};

const DailyBreakdownTable = ({
  sortedRows,
  bucketList,
  showPrint,
  showOnline,
  summary, // eslint-disable-line no-unused-vars
  colSpanPerBucket,
}) => {
  if (bucketList.length === 0) {
    return null;
  }

  // Check if only one user - use vertical layout for better CEO viewing
  const isSingleUser = sortedRows.length === 1;
  const singleUser = isSingleUser ? sortedRows[0] : null;

  // Vertical layout for single user (CEO-friendly)
  if (isSingleUser && singleUser) {
    // Extract dates and time slots from buckets
    const extractDateAndTime = (bucket) => {
      try {
        const date = new Date(bucket);
        if (!isNaN(date.getTime())) {
          return {
            date: format(date, "yyyy-MM-dd"),
            dateLabel: format(date, "dd MMM yyyy"),
            time: format(date, "HH:mm"),
            fullBucket: bucket,
          };
        }
        // Fallback for string parsing
        const match = bucket.match(/(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
        if (match) {
          const dateObj = new Date(match[1]);
          return {
            date: match[1],
            dateLabel: format(dateObj, "dd MMM yyyy"),
            time: match[2],
            fullBucket: bucket,
          };
        }
        return null;
      } catch (error) {
        return null;
      }
    };

    // Group buckets by date and time
    const dateTimeMap = {};
    const timeSlots = new Set();
    const dates = new Set();

    bucketList.forEach((bucket) => {
      const extracted = extractDateAndTime(bucket);
      if (extracted) {
        dates.add(extracted.date);
        timeSlots.add(extracted.time);
        if (!dateTimeMap[extracted.date]) {
          dateTimeMap[extracted.date] = {
            date: extracted.date,
            dateLabel: extracted.dateLabel,
            times: {},
          };
        }
        dateTimeMap[extracted.date].times[extracted.time] = bucket;
      }
    });

    const sortedDates = Array.from(dates).sort();
    const sortedTimeSlots = Array.from(timeSlots).sort();

    return (
      <Box sx={{ mt: 3, width: "100%" }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
          Daily Breakdown - {singleUser.user}
        </Typography>
        <Card variant="outlined">
          <CardContent>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Print Total
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    {singleUser.printTotal || 0}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Online Total
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    {singleUser.onlineTotal || 0}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Net Total
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    color="success.main"
                  >
                    {singleUser.netTotal || 0}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Copy
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    color="warning.main"
                  >
                    {singleUser.copy || 0}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
            <TableContainer
              component={Paper}
              sx={{ maxHeight: "60vh", overflowY: "auto", overflowX: "auto" }}
            >
              <Table size="small" stickyHeader>
                <TableHead>
                  {/* Time bucket headers row */}
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        backgroundColor: "primary.dark",
                        color: BACKGROUND_COLORS.white,
                        minWidth: 150,
                        position: "sticky",
                        left: 0,
                        zIndex: 4,
                      }}
                    >
                      Date
                    </TableCell>
                    {sortedTimeSlots.map((time) => (
                      <React.Fragment key={time}>
                        {showPrint && (
                          <TableCell
                            align="center"
                            sx={{
                              fontWeight: 700,
                              backgroundColor: "primary.light",
                              color: BACKGROUND_COLORS.white,
                              minWidth: 80,
                              fontSize: "0.85rem",
                            }}
                          >
                            {time}
                            <br />
                            <span style={{ fontSize: "0.7rem" }}>P</span>
                          </TableCell>
                        )}
                        {showOnline && (
                          <TableCell
                            align="center"
                            sx={{
                              fontWeight: 700,
                              backgroundColor: "primary.light",
                              color: BACKGROUND_COLORS.white,
                              minWidth: 80,
                              fontSize: "0.85rem",
                            }}
                          >
                            {time}
                            <br />
                            <span style={{ fontSize: "0.7rem" }}>O</span>
                          </TableCell>
                        )}
                        <TableCell
                          align="center"
                          sx={{
                            fontWeight: 700,
                            backgroundColor: "grey.700",
                            color: BACKGROUND_COLORS.white,
                            minWidth: 80,
                            fontSize: "0.85rem",
                          }}
                        >
                          {time}
                          <br />
                          <span style={{ fontSize: "0.7rem" }}>T</span>
                        </TableCell>
                      </React.Fragment>
                    ))}
                    <TableCell
                      align="center"
                      sx={{
                        fontWeight: 700,
                        backgroundColor: "primary.dark",
                        color: BACKGROUND_COLORS.white,
                        minWidth: 120,
                        position: "sticky",
                        right: 0,
                        zIndex: 3,
                      }}
                    >
                      Date Total
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sortedDates.map((date, dateIndex) => {
                    const dateData = dateTimeMap[date];
                    let dateTotal = 0;

                    return (
                      <TableRow
                        key={date}
                        sx={{
                          backgroundColor:
                            dateIndex % 2 === 0
                              ? "background.paper"
                              : "grey.50",
                          "&:hover": { backgroundColor: "action.hover" },
                        }}
                      >
                        <TableCell
                          component="th"
                          scope="row"
                          sx={{
                            fontWeight: 600,
                            position: "sticky",
                            left: 0,
                            backgroundColor:
                              dateIndex % 2 === 0
                                ? "background.paper"
                                : "grey.50",
                            zIndex: 2,
                            borderRight: "2px solid",
                            borderColor: "divider",
                          }}
                        >
                          {dateData.dateLabel}
                        </TableCell>
                        {sortedTimeSlots.map((time) => {
                          const bucket = dateData.times[time];
                          const b = bucket
                            ? singleUser.buckets[bucket] || {
                                print: 0,
                                online: 0,
                              }
                            : { print: 0, online: 0 };
                          const total = (b.print || 0) + (b.online || 0);
                          const isLow =
                            (b.print || 0) < 5 || (b.online || 0) < 5;

                          dateTotal += total;

                          return (
                            <React.Fragment key={time}>
                              {showPrint && (
                                <TableCell
                                  align="center"
                                  sx={{
                                    fontSize: "0.85rem",
                                    color:
                                      (b.print || 0) < 5
                                        ? "error.main"
                                        : "inherit",
                                    fontWeight:
                                      (b.print || 0) < 5 ? "bold" : "normal",
                                  }}
                                >
                                  {b.print || 0}
                                </TableCell>
                              )}
                              {showOnline && (
                                <TableCell
                                  align="center"
                                  sx={{
                                    fontSize: "0.85rem",
                                    color:
                                      (b.online || 0) < 5
                                        ? "error.main"
                                        : "inherit",
                                    fontWeight:
                                      (b.online || 0) < 5 ? "bold" : "normal",
                                  }}
                                >
                                  {b.online || 0}
                                </TableCell>
                              )}
                              <TableCell
                                align="center"
                                sx={{
                                  fontSize: "0.85rem",
                                  fontWeight: 600,
                                  color: isLow ? "error.main" : "inherit",
                                }}
                              >
                                {total}
                              </TableCell>
                            </React.Fragment>
                          );
                        })}
                        <TableCell
                          align="center"
                          sx={{
                            fontSize: "0.95rem",
                            fontWeight: 700,
                            position: "sticky",
                            right: 0,
                            backgroundColor:
                              dateIndex % 2 === 0
                                ? "background.paper"
                                : "grey.50",
                            zIndex: 2,
                            borderLeft: "2px solid",
                            borderColor: "divider",
                            color: "primary.main",
                          }}
                        >
                          {dateTotal}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {/* Summary Row */}
                  <TableRow
                    sx={{
                      backgroundColor: "primary.dark",
                      "& .MuiTableCell-root": {
                        color: BACKGROUND_COLORS.white,
                        fontWeight: 700,
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        position: "sticky",
                        left: 0,
                        zIndex: 2,
                        backgroundColor: "primary.dark",
                        color: BACKGROUND_COLORS.white,
                        borderRight: "2px solid",
                        borderColor: "primary.main",
                      }}
                    >
                      TOTAL
                    </TableCell>
                    {sortedTimeSlots.map((time) => {
                      let timePrintTotal = 0;
                      let timeOnlineTotal = 0;
                      let timeTotal = 0;

                      sortedDates.forEach((date) => {
                        const dateData = dateTimeMap[date];
                        const bucket = dateData.times[time];
                        if (bucket) {
                          const b = singleUser.buckets[bucket] || {
                            print: 0,
                            online: 0,
                          };
                          timePrintTotal += b.print || 0;
                          timeOnlineTotal += b.online || 0;
                          timeTotal += (b.print || 0) + (b.online || 0);
                        }
                      });

                      return (
                        <React.Fragment key={time}>
                          {showPrint && (
                            <TableCell align="center">
                              {timePrintTotal}
                            </TableCell>
                          )}
                          {showOnline && (
                            <TableCell align="center">
                              {timeOnlineTotal}
                            </TableCell>
                          )}
                          <TableCell align="center" sx={{ fontSize: "1rem" }}>
                            {timeTotal}
                          </TableCell>
                        </React.Fragment>
                      );
                    })}
                    <TableCell
                      align="center"
                      sx={{
                        fontSize: "1.1rem",
                        position: "sticky",
                        right: 0,
                        zIndex: 2,
                        backgroundColor: "primary.dark",
                        color: BACKGROUND_COLORS.white,
                        borderLeft: "2px solid",
                        borderColor: "primary.main",
                      }}
                    >
                      {singleUser.total || 0}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Box>
    );
  }

  // Horizontal layout for multiple users
  return (
    <Box sx={{ mt: 3, width: "100%" }}>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        Daily Breakdown
      </Typography>
      <TableContainer
        component={Paper}
        sx={{ overflowX: "auto", maxHeight: "70vh", width: "100%" }}
      >
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: 700,
                  position: "sticky",
                  left: 0,
                  zIndex: 3,
                  backgroundColor: "background.paper",
                  color: "text.primary",
                  minWidth: 120,
                }}
              >
                User
              </TableCell>
              <TableCell
                align="center"
                colSpan={bucketList.length * colSpanPerBucket}
                sx={{
                  fontWeight: 700,
                  backgroundColor: "grey.100",
                  color: "text.primary",
                }}
              >
                Daily Breakdown
              </TableCell>
            </TableRow>

            {/* Bucket headers */}
            <TableRow>
              {bucketList.map((bucket) => (
                <TableCell
                  key={bucket}
                  align="center"
                  colSpan={colSpanPerBucket}
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    backgroundColor: "grey.50",
                    color: "text.primary",
                  }}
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
                      sx={{
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        width: 60,
                        backgroundColor: "grey.50",
                        color: "text.primary",
                      }}
                    >
                      P
                    </TableCell>
                  );
                if (showOnline)
                  subCols.push(
                    <TableCell
                      key={`${bucket}-Online`}
                      align="center"
                      sx={{
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        width: 60,
                        backgroundColor: "grey.50",
                        color: "text.primary",
                      }}
                    >
                      O
                    </TableCell>
                  );
                return subCols;
              })}
            </TableRow>
          </TableHead>

          <TableBody>
            {sortedRows.map((u, index) => (
              <TableRow
                key={u.user}
                sx={{
                  backgroundColor:
                    index % 2 === 0 ? "background.paper" : "grey.50",
                  "&:hover": { backgroundColor: "action.hover" },
                }}
              >
                {/* User */}
                <TableCell
                  component="th"
                  scope="row"
                  sx={(theme) => ({
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    position: "sticky",
                    left: 0,
                    backgroundColor:
                      index % 2 === 0
                        ? theme.palette.background.paper
                        : theme.palette.grey[50],
                    zIndex: 2,
                    borderRight: `2px solid ${theme.palette.divider}`,
                  })}
                >
                  {u.user}
                </TableCell>

                {/* Daily Buckets */}
                {bucketList.map((bucket) => {
                  const b = u.buckets[bucket] || { print: 0, online: 0 };
                  return (
                    <React.Fragment key={`${u.user}-${bucket}`}>
                      {showPrint && (
                        <TableCell
                          align="center"
                          sx={{
                            fontSize: "0.85rem",
                            color:
                              (b.print || 0) < 5 ? "error.main" : "inherit",
                            fontWeight: (b.print || 0) < 5 ? "bold" : "normal",
                          }}
                        >
                          {b.print || 0}
                        </TableCell>
                      )}
                      {showOnline && (
                        <TableCell
                          align="center"
                          sx={{
                            fontSize: "0.85rem",
                            color:
                              (b.online || 0) < 5 ? "error.main" : "inherit",
                            fontWeight: (b.online || 0) < 5 ? "bold" : "normal",
                          }}
                        >
                          {b.online || 0}
                        </TableCell>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableRow>
            ))}

            {/* Summary Row */}
            <TableRow
              sx={{
                backgroundColor: "primary.dark",
                "& .MuiTableCell-root": {
                  color: BACKGROUND_COLORS.white,
                  fontWeight: 700,
                  borderColor: "primary.main",
                },
              }}
            >
              <TableCell
                sx={{
                  position: "sticky",
                  left: 0,
                  zIndex: 2,
                  backgroundColor: "primary.dark",
                  color: BACKGROUND_COLORS.white,
                  borderRight: "2px solid",
                  borderColor: "primary.main",
                }}
              >
                TOTAL
              </TableCell>
              {bucketList.flatMap((bucket) => {
                const subCols = [];
                // Calculate totals for this bucket
                const bucketPrintTotal = sortedRows.reduce(
                  (sum, u) => sum + (u.buckets[bucket]?.print || 0),
                  0
                );
                const bucketOnlineTotal = sortedRows.reduce(
                  (sum, u) => sum + (u.buckets[bucket]?.online || 0),
                  0
                );
                if (showPrint)
                  subCols.push(
                    <TableCell key={`${bucket}-Print`} align="center">
                      {bucketPrintTotal}
                    </TableCell>
                  );
                if (showOnline)
                  subCols.push(
                    <TableCell key={`${bucket}-Online`} align="center">
                      {bucketOnlineTotal}
                    </TableCell>
                  );
                return subCols;
              })}
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

DailyBreakdownTable.propTypes = {
  sortedRows: PropTypes.array.isRequired,
  bucketList: PropTypes.array.isRequired,
  showPrint: PropTypes.bool.isRequired,
  showOnline: PropTypes.bool.isRequired,
  summary: PropTypes.object.isRequired,
  colSpanPerBucket: PropTypes.number.isRequired,
};

export default DailyBreakdownTable;
