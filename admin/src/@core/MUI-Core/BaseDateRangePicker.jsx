import { useMemo, useRef, useState, forwardRef } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  Slide,
  Stack,
  Typography,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
  TextField,
} from "@mui/material";
import { motion } from "framer-motion";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { PickersDay } from "@mui/x-date-pickers/PickersDay";
import { MobileDatePicker } from "@mui/x-date-pickers/MobileDatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
  parseISO,
  isValid,
  format,
  isAfter,
  isBefore,
  differenceInDays,
  subDays,
  subMonths,
} from "date-fns";
import PropTypes from "prop-types";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

/**
 * Premium single-calendar date range picker.
 * Travel-style UX: first click = start, second click = end.
 */
const BaseDateRangePicker = ({
  labelStart = "Start Date",
  labelEnd = "End Date",
  value,
  onChange,
  size = "small",
  sx = {},
  minDate,
  maxDate,
  showTime = true,
  placeholder = "Select Date Range",
}) => {
  const theme = useTheme();
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);

  const parseValue = (input) => {
    if (!input) return null;
    if (input instanceof Date && isValid(input)) return input;
    if (typeof input === "string") {
      const parsed = parseISO(input);
      return isValid(parsed) ? parsed : null;
    }
    return null;
  };

  const initialStart = parseValue(value?.startDate || value?.[0]);
  const initialEnd = parseValue(value?.endDate || value?.[1]);

  const [draftStart, setDraftStart] = useState(initialStart);
  const [draftEnd, setDraftEnd] = useState(initialEnd);
  const [customRangeValue, setCustomRangeValue] = useState("");
  const [customRangeUnit, setCustomRangeUnit] = useState("days"); // 'days' or 'months'

  const displayFormat = showTime ? "dd MMM yyyy, HH:mm" : "dd MMM";
  const displayStart = draftStart ? format(draftStart, displayFormat) : "";
  const displayEnd = draftEnd ? format(draftEnd, displayFormat) : "";
  const displayValue = [displayStart, displayEnd].filter(Boolean).join(" – ");

  const handleDaySelect = (date) => {
    if (!draftStart || (draftStart && draftEnd)) {
      const newStart =
        showTime && draftStart
          ? new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            draftStart.getHours(),
            draftStart.getMinutes()
          )
          : date;
      setDraftStart(newStart);
      setDraftEnd(null);
      return;
    }

    if (isBefore(date, draftStart)) {
      const newEnd =
        showTime && draftStart
          ? new Date(
            draftStart.getFullYear(),
            draftStart.getMonth(),
            draftStart.getDate(),
            draftStart.getHours(),
            draftStart.getMinutes()
          )
          : draftStart;
      const newStart =
        showTime && draftEnd
          ? new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            draftEnd.getHours(),
            draftEnd.getMinutes()
          )
          : date;
      setDraftEnd(newEnd);
      setDraftStart(newStart);
      return;
    }

    const newEnd =
      showTime && draftEnd
        ? new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          draftEnd.getHours(),
          draftEnd.getMinutes()
        )
        : date;
    setDraftEnd(newEnd);
  };

  const handleStartTimeChange = (time) => {
    if (!time || !draftStart) return;
    const newStart = new Date(
      draftStart.getFullYear(),
      draftStart.getMonth(),
      draftStart.getDate(),
      time.getHours(),
      time.getMinutes()
    );
    setDraftStart(newStart);
  };

  const handleEndTimeChange = (time) => {
    if (!time || !draftEnd) return;
    const newEnd = new Date(
      draftEnd.getFullYear(),
      draftEnd.getMonth(),
      draftEnd.getDate(),
      time.getHours(),
      time.getMinutes()
    );
    setDraftEnd(newEnd);
  };

  const handleApply = () => {
    onChange({
      startDate: draftStart ? draftStart.toISOString() : "",
      endDate: draftEnd ? draftEnd.toISOString() : "",
    });
    setOpen(false);
  };

  const handleClear = () => {
    setDraftStart(null);
    setDraftEnd(null);
    onChange({ startDate: "", endDate: "" });
    setOpen(false);
  };

  const applyPreset = (count, unit = "days") => {
    const end = new Date();
    let start;
    if (unit === "days") {
      start = subDays(end, count - 1);
    } else {
      start = subMonths(end, count);
    }
    setDraftStart(start);
    setDraftEnd(end);
    onChange({
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    });
    setOpen(false);
  };

  const isInRange = (day) => {
    if (!draftStart || !draftEnd) return false;
    return !isBefore(day, draftStart) && !isAfter(day, draftEnd);
  };

  const referenceMonth = useMemo(() => draftStart || new Date(), [draftStart]);

  const daysCount =
    draftStart && draftEnd
      ? differenceInDays(draftEnd, draftStart) + 1
      : null;

  const presets = [
    { label: "Today", value: 1, unit: "days" },
    { label: "3D", value: 3, unit: "days" },
    { label: "7D", value: 7, unit: "days" },
    { label: "15D", value: 15, unit: "days" },
    { label: "1M", value: 1, unit: "months" },
    { label: "2M", value: 2, unit: "months" },
    { label: "3M", value: 3, unit: "months" },
  ];

  const isDark = theme.palette.mode === "dark";

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ ...sx }}>
        {/* Trigger Button */}
        <Box ref={anchorRef}>
          <Tooltip title="Select date range" arrow>
            <Box
              onClick={() => setOpen(true)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                padding: "5px 14px",
                borderRadius: "20px",
                cursor: "pointer",
                transition: "all 0.25s ease",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                backdropFilter: "blur(6px)",
                userSelect: "none",
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.18)",
                  borderColor: "rgba(255, 255, 255, 0.35)",
                  transform: "translateY(-1px)",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
                },
                "&:active": {
                  transform: "translateY(0)",
                },
              }}
            >
              <CalendarTodayIcon
                sx={{ fontSize: "0.95rem", color: "inherit", opacity: 0.85 }}
              />
              <Typography
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "inherit",
                  whiteSpace: "nowrap",
                  letterSpacing: "0.01em",
                }}
              >
                {displayValue || placeholder}
              </Typography>
            </Box>
          </Tooltip>
        </Box>

        {/* Dialog */}
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          maxWidth={false}
          TransitionComponent={SlideTransition}
          slotProps={{
            backdrop: {
              sx: {
                backgroundColor: isDark
                  ? "rgba(0,0,0,0.6)"
                  : "rgba(0,0,0,0.25)",
                backdropFilter: "blur(4px)",
              },
            },
          }}
          PaperProps={{
            sx: {
              maxHeight: "92vh",
              maxWidth: 400,
              width: "95vw",
              boxShadow: isDark
                ? "0 24px 80px rgba(0,0,0,0.7)"
                : "0 24px 64px rgba(0,0,0,0.12), 0 0 1px rgba(0,0,0,0.1)",
              borderRadius: "28px",
              border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}`,
              overflow: "hidden",
              background: isDark
                ? "linear-gradient(160deg, #1c1c22 0%, #141418 100%)"
                : "linear-gradient(160deg, #ffffff 0%, #f7f8fb 100%)",
            },
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              px: 2.5,
              pt: 2.5,
              pb: 1.5,
            }}
          >
            <Typography
              sx={{
                fontSize: "1.1rem",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                background: isDark
                  ? "linear-gradient(90deg, #fff, #aaa)"
                  : `linear-gradient(90deg, ${theme.palette.text.primary}, ${alpha(theme.palette.text.primary, 0.6)})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Pick Date Range
            </Typography>
            <IconButton
              onClick={() => setOpen(false)}
              size="small"
              sx={{
                width: 32,
                height: 32,
                bgcolor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.04)",
                "&:hover": {
                  bgcolor: isDark
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(0,0,0,0.08)",
                },
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: "1rem" }} />
            </IconButton>
          </Box>

          <DialogContent sx={{ px: 2.5, pt: 0, pb: 2 }}>
            <Stack spacing={2}>
              {/* Selection Summary */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "stretch",
                  borderRadius: "18px",
                  overflow: "hidden",
                  border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                }}
              >
                {/* Start Date Picker */}
                <MobileDatePicker
                  enableAccessibleFieldDOMStructure={false}
                  value={draftStart}
                  onChange={(date) => {
                    if (date) {
                      setDraftStart(date);
                      if (draftEnd && isAfter(date, draftEnd)) {
                        setDraftEnd(null);
                      }
                    }
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      variant: "standard",
                      InputProps: { disableUnderline: true },
                      sx: { flex: 1 },
                    },
                  }}
                  slots={{
                    textField: (params) => (
                      <Box
                        {...params.InputProps}
                        sx={{
                          flex: 1,
                          textAlign: "center",
                          py: 1.5,
                          px: 1,
                          bgcolor: draftStart
                            ? alpha(theme.palette.primary.main, isDark ? 0.12 : 0.06)
                            : "transparent",
                          transition: "all 0.3s ease",
                          cursor: "pointer",
                          "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.15),
                          },
                        }}
                        onClick={params.onClick}
                        ref={params.inputRef}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.6rem",
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: draftStart ? "primary.main" : "text.disabled",
                            mb: 0.3,
                          }}
                        >
                          From
                        </Typography>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.85rem",
                            color: draftStart ? "text.primary" : "text.disabled",
                          }}
                        >
                          {draftStart ? format(draftStart, "MMM d, yyyy") : "Select"}
                        </Typography>
                      </Box>
                    ),
                  }}
                />

                {/* Arrow / Day Count */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    px: 0.5,
                    position: "relative",
                  }}
                >
                  {daysCount ? (
                    <Tooltip title="Reset selection">
                      <Box
                        onClick={() => { setDraftStart(null); setDraftEnd(null); }}
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "primary.main",
                          color: "white",
                          fontSize: "0.6rem",
                          fontWeight: 800,
                          cursor: "pointer",
                          transition: "0.2s",
                          "&:hover": { transform: "scale(1.1)", bgcolor: "error.main" },
                        }}
                      >
                        {daysCount}D
                      </Box>
                    </Tooltip>
                  ) : (
                    <ArrowForwardRoundedIcon
                      sx={{
                        fontSize: "1.2rem",
                        color: "text.disabled",
                      }}
                    />
                  )}
                </Box>

                {/* End Date Picker */}
                <MobileDatePicker
                  enableAccessibleFieldDOMStructure={false}
                  value={draftEnd}
                  onChange={(date) => {
                    if (date) {
                      setDraftEnd(date);
                      if (draftStart && isBefore(date, draftStart)) {
                        setDraftStart(date);
                        setDraftEnd(draftStart);
                      }
                    }
                  }}
                  disabled={!draftStart}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      variant: "standard",
                      InputProps: { disableUnderline: true },
                      sx: { flex: 1 },
                    },
                  }}
                  slots={{
                    textField: (params) => (
                      <Box
                        {...params.InputProps}
                        sx={{
                          flex: 1,
                          textAlign: "center",
                          py: 1.5,
                          px: 1,
                          bgcolor: draftEnd
                            ? alpha(theme.palette.primary.main, isDark ? 0.12 : 0.06)
                            : "transparent",
                          transition: "all 0.3s ease",
                          cursor: draftStart ? "pointer" : "default",
                          "&:hover": {
                            bgcolor: draftStart ? alpha(theme.palette.primary.main, 0.15) : "transparent",
                          },
                        }}
                        onClick={params.onClick}
                        ref={params.inputRef}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.6rem",
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: draftEnd ? "primary.main" : "text.disabled",
                            mb: 0.3,
                          }}
                        >
                          To
                        </Typography>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.85rem",
                            color: draftEnd ? "text.primary" : "text.disabled",
                          }}
                        >
                          {draftEnd ? format(draftEnd, "MMM d, yyyy") : "Select"}
                        </Typography>
                      </Box>
                    ),
                  }}
                />
              </Box>

              {/* Quick Presets */}
              <Box
                sx={{
                  display: "flex",
                  gap: 0.75,
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                {presets.map((p) => (
                  <Button
                    key={`${p.value}-${p.unit}`}
                    onClick={() => applyPreset(p.value, p.unit)}
                    size="small"
                    sx={{
                      minWidth: 0,
                      flex: "1 1 auto",
                      py: 0.6,
                      px: 1,
                      borderRadius: "12px",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color: "text.secondary",
                      bgcolor: isDark
                        ? "rgba(255,255,255,0.04)"
                        : "rgba(0,0,0,0.03)",
                      border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                      textTransform: "none",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: "primary.main",
                        borderColor: alpha(theme.palette.primary.main, 0.3),
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    {p.label}
                  </Button>
                ))}
              </Box>

              {/* Custom Input Section */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                  p: 2,
                  borderRadius: "20px",
                  bgcolor: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)",
                  border: `1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
                }}
              >
                <Typography sx={{ fontSize: "0.7rem", fontWeight: 800, opacity: 0.6, letterSpacing: "0.05em", px: 0.5 }}>
                  CUSTOM RANGE QUICK-SET
                </Typography>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  <TextField
                    size="small"
                    placeholder="Value"
                    type="number"
                    value={customRangeValue}
                    onChange={(e) => setCustomRangeValue(e.target.value)}
                    sx={{
                      width: "80px",
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        bgcolor: isDark ? "rgba(255,255,255,0.03)" : "white",
                      },
                    }}
                  />
                  <Stack
                    direction="row"
                    sx={{
                      bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
                      borderRadius: "14px",
                      p: 0.5,
                      flex: 1,
                    }}
                  >
                    {["days", "months"].map((unit) => (
                      <Button
                        key={unit}
                        size="small"
                        fullWidth
                        onClick={() => setCustomRangeUnit(unit)}
                        sx={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          borderRadius: "10px",
                          py: 1,
                          textTransform: "uppercase",
                          bgcolor: customRangeUnit === unit ? "primary.main" : "transparent",
                          color: customRangeUnit === unit ? "primary.contrastText" : "text.secondary",
                          "&:hover": {
                            bgcolor: customRangeUnit === unit ? "primary.dark" : alpha(theme.palette.primary.main, 0.1),
                          },
                          transition: "all 0.2s ease",
                        }}
                      >
                        {unit}
                      </Button>
                    ))}
                  </Stack>
                  <IconButton
                    color="primary"
                    disabled={!customRangeValue}
                    onClick={() => applyPreset(parseInt(customRangeValue), customRangeUnit)}
                    sx={{
                      bgcolor: "primary.main",
                      color: "white",
                      width: 44,
                      height: 44,
                      borderRadius: "14px",
                      "&:hover": { bgcolor: "primary.dark" },
                      "&.Mui-disabled": { bgcolor: "action.disabledBackground" },
                    }}
                  >
                    <CheckRoundedIcon />
                  </IconButton>
                </Box>
              </Box>

              {/* Calendar */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <DateCalendar
                  value={draftStart || draftEnd}
                  onChange={handleDaySelect}
                  minDate={minDate}
                  maxDate={maxDate}
                  referenceDate={referenceMonth}
                  slots={{ day: CustomDay }}
                  slotProps={{
                    day: { draftStart, draftEnd, isInRange },
                  }}
                  sx={{
                    width: "100%",
                    borderRadius: "20px",
                    border: `1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}`,
                    bgcolor: isDark
                      ? "rgba(255,255,255,0.02)"
                      : "rgba(0,0,0,0.01)",
                    "& .MuiPickersCalendarHeader-root": {
                      pl: 2,
                      pr: 1,
                    },
                    "& .MuiPickersCalendarHeader-label": {
                      fontWeight: 800,
                      fontSize: "0.95rem",
                    },
                    "& .MuiDayCalendar-weekDayLabel": {
                      fontWeight: 700,
                      fontSize: "0.7rem",
                      color: "text.disabled",
                    },
                    "& .MuiPickersDay-root": {
                      fontSize: "0.8rem",
                      fontWeight: 500,
                      borderRadius: "12px",
                      width: 38,
                      height: 38,
                      margin: "1px",
                    },
                  }}
                />
              </motion.div>

              {/* Time pickers */}
              {showTime && (
                <Stack direction="row" spacing={1.5} justifyContent="center">
                  <TimePicker
                    enableAccessibleFieldDOMStructure={false}
                    label="Start Time"
                    value={draftStart}
                    onChange={handleStartTimeChange}
                    slotProps={{
                      textField: {
                        size: "small",
                        sx: {
                          flex: 1,
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "14px",
                            fontSize: "0.85rem",
                          },
                        },
                      },
                    }}
                  />
                  <TimePicker
                    enableAccessibleFieldDOMStructure={false}
                    label="End Time"
                    value={draftEnd}
                    onChange={handleEndTimeChange}
                    slotProps={{
                      textField: {
                        size: "small",
                        sx: {
                          flex: 1,
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "14px",
                            fontSize: "0.85rem",
                          },
                        },
                      },
                    }}
                  />
                </Stack>
              )}
            </Stack>
          </DialogContent>

          {/* Footer */}
          <Box
            sx={{
              px: 2.5,
              pb: 2.5,
              pt: 0.5,
              display: "flex",
              gap: 1,
            }}
          >
            <Button
              fullWidth
              variant="text"
              onClick={handleClear}
              sx={{
                borderRadius: "14px",
                py: 1.2,
                fontWeight: 700,
                fontSize: "0.8rem",
                color: "text.secondary",
                bgcolor: isDark
                  ? "rgba(255,255,255,0.04)"
                  : "rgba(0,0,0,0.03)",
                "&:hover": {
                  bgcolor: isDark
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(0,0,0,0.06)",
                },
                textTransform: "none",
              }}
            >
              Reset
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApply}
              disabled={!draftStart || !draftEnd}
              startIcon={<CheckRoundedIcon sx={{ fontSize: "1rem" }} />}
              sx={{
                borderRadius: "14px",
                py: 1.2,
                fontWeight: 700,
                fontSize: "0.8rem",
                textTransform: "none",
                boxShadow: "none",
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                "&:hover": {
                  boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.35)}`,
                  transform: "translateY(-1px)",
                },
                "&:active": {
                  transform: "translateY(0)",
                },
                "&.Mui-disabled": {
                  background: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(0,0,0,0.08)",
                },
                transition: "all 0.25s ease",
              }}
            >
              Apply Range
            </Button>
          </Box>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

// Custom day renderer with range highlight
const CustomDay = (props) => {
  const { day, draftStart, draftEnd, isInRange, outsideCurrentMonth, ...rest } =
    props;
  const inRange = day && isInRange(day);
  const isStart =
    draftStart && day && day.toDateString() === draftStart.toDateString();
  const isEnd =
    draftEnd && day && day.toDateString() === draftEnd.toDateString();

  return (
    <Box
      sx={{
        position: "relative",
        // Range bridge background
        ...(inRange && !isStart && !isEnd
          ? {
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
            borderRadius: 0,
          }
          : {}),
        ...(isStart && draftEnd
          ? {
            background: (theme) =>
              `linear-gradient(90deg, transparent 50%, ${alpha(theme.palette.primary.main, 0.08)} 50%)`,
            borderRadius: 0,
          }
          : {}),
        ...(isEnd && draftStart
          ? {
            background: (theme) =>
              `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.08)} 50%, transparent 50%)`,
            borderRadius: 0,
          }
          : {}),
      }}
    >
      <PickersDay
        {...rest}
        day={day}
        outsideCurrentMonth={outsideCurrentMonth}
        selected={isStart || isEnd}
        sx={{
          transition: "all 0.15s ease",
          borderRadius: "12px",
          ...(inRange && !isStart && !isEnd
            ? {
              color: "primary.main",
              fontWeight: 700,
              "&:hover": {
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
              },
            }
            : {}),
          ...(isStart || isEnd
            ? {
              bgcolor: "primary.main",
              color: "primary.contrastText",
              fontWeight: 800,
              boxShadow: (theme) =>
                `0 3px 10px ${alpha(theme.palette.primary.main, 0.4)}`,
              "&:hover": {
                bgcolor: "primary.dark",
              },
              "&.Mui-selected": {
                bgcolor: "primary.main",
                "&:hover": { bgcolor: "primary.dark" },
              },
            }
            : {}),
        }}
      />
    </Box>
  );
};

CustomDay.propTypes = {
  day: PropTypes.instanceOf(Date),
  draftStart: PropTypes.instanceOf(Date),
  draftEnd: PropTypes.instanceOf(Date),
  isInRange: PropTypes.func.isRequired,
  outsideCurrentMonth: PropTypes.bool,
};

BaseDateRangePicker.propTypes = {
  labelStart: PropTypes.string,
  labelEnd: PropTypes.string,
  value: PropTypes.oneOfType([
    PropTypes.shape({
      startDate: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.instanceOf(Date),
      ]),
      endDate: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.instanceOf(Date),
      ]),
    }),
    PropTypes.arrayOf(
      PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)])
    ),
  ]),
  onChange: PropTypes.func.isRequired,
  size: PropTypes.oneOf(["small", "medium"]),
  sx: PropTypes.object,
  minDate: PropTypes.instanceOf(Date),
  maxDate: PropTypes.instanceOf(Date),
  showTime: PropTypes.bool,
  placeholder: PropTypes.string,
};

const SlideTransition = forwardRef(function SlideTransition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default BaseDateRangePicker;
