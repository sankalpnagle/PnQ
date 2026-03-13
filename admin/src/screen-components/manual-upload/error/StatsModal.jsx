import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Button,
  Stack,
  useTheme,
} from "@mui/material";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import TableChartRoundedIcon from "@mui/icons-material/TableChartRounded";
import { format, parseISO } from "date-fns";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import StatGrid from "./StatGrid";
import StatCharts from "./StatCharts";

// Constants
const steps = [
  { label: "Table", icon: <TableChartRoundedIcon fontSize="medium" /> },
  { label: "Chart", icon: <BarChartRoundedIcon fontSize="medium" /> },
];

const daysJumper = [
  { label: "Today", value: 1 },
  { label: "This Week", value: 7 },
  { label: "This Month", value: 30 },
];

const StatsModal = ({ open, onClose, stats = [], setFromDate = () => {} }) => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedDays, setSelectedDays] = useState(1);

  const [statsData, setStatsData] = useState([]);

  useEffect(() => {
    if (!stats?.length) return;

    const tempMap = new Map();

    stats.forEach((item, index) => {
      if (!item.feedDate || !item.publicationName) return;

      const date = format(parseISO(item.feedDate), "yyyy-MM-dd");
      const publication = item.publicationName;

      const key = `${date}|${publication}`;
      if (tempMap.has(key)) {
        tempMap.get(key).articles += 1;
      } else {
        tempMap.set(key, {
          id: index,
          date,
          publication,
          articles: 1,
          sourceName: item.sourceName,
        });
      }
    });

    setStatsData(Array.from(tempMap.values()));
  }, [stats]);

  const handleStepChange = (_, newStep) => {
    if (newStep !== null) setActiveStep(newStep);
  };

  const handleDaysChange = (value) => {
    setSelectedDays(value);
    setFromDate && setFromDate(value);
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={onClose}
      title={
        <Typography
          variant="h6"
          color="primary.main"
          display="flex"
          alignItems="center"
          gap={1}
        >
          <BarChartRoundedIcon />
          Error Stats
        </Typography>
      }
      showCloseIcon
      height={"95vh"}
    >
      <Box sx={{ p: 2 }}>
        {/* Step Selector */}
        <ToggleButtonGroup
          value={activeStep}
          exclusive
          onChange={handleStepChange}
          fullWidth
          sx={{
            mb: 2,
            "& .MuiToggleButton-root": {
              textTransform: "none",
              flex: 1,
              borderRadius: 2,
              color: theme.palette.text.primary,
              "&.Mui-selected": {
                color: theme.palette.primary.contrastText,
                backgroundColor: theme.palette.primary.main,
              },
            },
          }}
        >
          {steps.map((step, index) => (
            <ToggleButton key={step.label} value={index}>
              {step.icon}&nbsp;{step.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {/* Days Filter */}
        {/* <Stack
          direction="row"
          spacing={1}
          justifyContent="center"
          sx={{ mb: 2 }}
        >
          {daysJumper.map((item) => (
            <Button
              key={item.value}
              variant={selectedDays === item.value ? "contained" : "outlined"}
              size="small"
              onClick={() => handleDaysChange(item.value)}
              sx={{ borderRadius: 2, textTransform: "none" }}
            >
              {item.label}
            </Button>
          ))}
        </Stack> */}

        {/* Content Area */}
        <Box>
          {activeStep === 0 ? (
            <StatGrid statsData={statsData} />
          ) : (
            <StatCharts statsData={statsData} />
          )}
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

StatsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  stats: PropTypes.array,
  setFromDate: PropTypes.func,
};

export default StatsModal;
