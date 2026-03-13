import { Box, Typography, useTheme } from "@mui/material";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ActionHeader from "./ActionHeader";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";

const DateSelection = () => {
  const [fromDate, setFromDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [activeJumper, setActiveJumper] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    const savedDates = localStorage.getItem("dates");
    if (savedDates) {
      const dates = JSON.parse(savedDates);
      setFromDate(dates.startDate);
      setEndDate(dates.endDate);
    }
  }, []);

  const handleDateChange = (name, value) => {
    if (name === "startDate") setFromDate(value);
    if (name === "endDate") setEndDate(value);
    setActiveJumper(null);
  };

  const handleSaveDates = () => {
    if (fromDate && endDate) {
      localStorage.setItem(
        "dates",
        JSON.stringify({ startDate: fromDate, endDate })
      );
      toast.success("Operation done");
    }
  };

  const handleClear = () => {
    localStorage.setItem(
      "dates",
      JSON.stringify({ startDate: null, endDate: null })
    );
    setFromDate(null);
    setEndDate(null);
    setActiveJumper(null);
    toast.success("Operation done");
  };

  const jumpers = [
    { label: "3Days", value: 3 },
    { label: "7Days", value: 7 },
    { label: "15Days", value: 15 },
    { label: "1Month", value: 30 },
  ];

  const handleJumperClick = (days) => {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - days);
    setFromDate(past.toISOString().slice(0, 10));
    setEndDate(today.toISOString().slice(0, 10));
    setActiveJumper(days);
  };

  return (
    <>
      <ActionHeader
        clearTooltip="Clear all selected dates"
        onClear={handleClear}
        saveTooltip="Save my priority dates."
        onCheck={handleSaveDates}
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          m: 5,
        }}
      >
        <BaseDatePicker
          label="Start Date"
          value={fromDate}
          onChange={(value) => handleDateChange("startDate", value)}
        />
        <BaseDatePicker
          label="End Date"
          value={endDate}
          onChange={(value) => handleDateChange("endDate", value)}
        />
        <Typography variant="caption" fontSize={"1rem"}>
          ⏱ Jump to
        </Typography>
        {/* Watch-like Jumpers */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
            px: 5,
          }}
        >
          {jumpers.map((j) => (
            <motion.div
              key={j.value}
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              onClick={() => handleJumperClick(j.value)}
              style={{ cursor: "pointer" }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  border: "2px solid",
                  borderColor: theme.palette.primary.main,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor:
                    activeJumper === j.value
                      ? theme.palette.primary.main
                      : "transparent",
                  color:
                    activeJumper === j.value
                      ? theme.palette.primary.contrastText
                      : "inherit",
                  position: "relative",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {j.label}
                {/* Ears of watch */}
                <Box
                  sx={{
                    width: 8,
                    height: 12,
                    borderRadius: "2px",
                    bgcolor: theme.palette.primary.main,
                    position: "absolute",
                    top: -8,
                    left: "50%",
                    transform: "translateX(-50%)",
                  }}
                />
                <Box
                  sx={{
                    width: 8,
                    height: 12,
                    borderRadius: "2px",
                    bgcolor: theme.palette.primary.main,
                    position: "absolute",
                    bottom: -8,
                    left: "50%",
                    transform: "translateX(-50%)",
                  }}
                />
              </Box>
            </motion.div>
          ))}
        </Box>
      </Box>
    </>
  );
};

export default DateSelection;
