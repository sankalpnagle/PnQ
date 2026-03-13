import PropTypes from "prop-types";
import React from "react";
import {
  Box,
  Paper,
  Typography,
  Stack,
  Card,
  Chip,
  Divider,
  Grid,
} from "@mui/material";
import { format } from "date-fns";

// Format bucket timestamp -> readable label
// Show date in "dd MMM" format (e.g., "01 DEC")
const formatBucketLabel = (bucket) => {
  if (!bucket) return "";
  try {
    const date = new Date(bucket);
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

// Group buckets by day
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

  return Object.values(dayMap).sort((a, b) => parseInt(a.day) - parseInt(b.day));
};

const DayWiseBucketBreakdown = ({ bucketList, userBuckets, showPrint, showOnline }) => {
  const dailyBreakdown = React.useMemo(
    () => groupBucketsByDay(bucketList, userBuckets),
    [bucketList, userBuckets]
  );

  if (dailyBreakdown.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="body2" color="text.secondary">
          No bucket data available
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        Day-wise Bucket Breakdown
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <Grid container spacing={2}>
        {dailyBreakdown.map((dayData) => (
          <Grid item xs={12} sm={6} md={4} key={dayData.day}>
            <Card variant="outlined" sx={{ p: 2, height: "100%" }}>
              <Stack spacing={1}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {dayData.dayLabel || `Day ${dayData.day}`}
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    {dayData.total}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  {showPrint && (
                    <Chip
                      label={`Print: ${dayData.totalPrint}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  )}
                  {showOnline && (
                    <Chip
                      label={`Online: ${dayData.totalOnline}`}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  )}
                </Stack>
                <Divider />
                <Box sx={{ maxHeight: 200, overflowY: "auto" }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom>
                    Time Buckets:
                  </Typography>
                  <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                    {dayData.buckets.map((bucket, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          p: 0.75,
                          backgroundColor: "grey.50",
                          borderRadius: 1,
                          fontSize: "0.75rem",
                        }}
                      >
                        <Typography variant="caption" fontWeight={600}>
                          {formatBucketLabel(bucket.bucket)}
                        </Typography>
                        <Stack direction="row" spacing={0.5} sx={{ mt: 0.25 }}>
                          {showPrint && (
                            <Typography variant="caption" color="primary.main">
                              P: {bucket.print}
                            </Typography>
                          )}
                          {showOnline && (
                            <Typography variant="caption" color="secondary.main">
                              O: {bucket.online}
                            </Typography>
                          )}
                          <Typography variant="caption" fontWeight={600}>
                            | Total: {bucket.total}
                          </Typography>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

DayWiseBucketBreakdown.propTypes = {
  bucketList: PropTypes.array.isRequired,
  userBuckets: PropTypes.object.isRequired,
  showPrint: PropTypes.bool.isRequired,
  showOnline: PropTypes.bool.isRequired,
};

export default DayWiseBucketBreakdown;

