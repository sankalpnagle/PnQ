import PropTypes from "prop-types";
import { Card, Typography, Box, Stack, useTheme } from "@mui/material";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { CARD_COLORS } from "../../constants/colors";

const SlideCard = ({
  title,
  value,
  percentage,
  timeLabel,
  color = "green",
  graph,
}) => {
  const theme = useTheme();
  const isPositive = parseFloat(percentage) >= 0;

  const colorMap = {
    green: theme.palette.success.main,
    blue: theme.palette.info.main,
    red: theme.palette.error.main,
  };

  const backgroundMap = {
    green: CARD_COLORS.greenBg,
    blue: CARD_COLORS.blueBg,
    red: CARD_COLORS.redBg,
  };

  return (
    <Card
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: theme.palette.background.paper,
        boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
      }}
    >
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
        {title}
      </Typography>

      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h5" fontWeight={700}>
          {value.toLocaleString()}
        </Typography>
        <Box sx={{ height: 40, width: 60 }}>{graph}</Box>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 1 }}>
        {isPositive ? (
          <ArrowDropUpIcon sx={{ color: colorMap[color], fontSize: 20 }} />
        ) : (
          <ArrowDropDownIcon sx={{ color: colorMap[color], fontSize: 20 }} />
        )}
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            color: colorMap[color],
          }}
        >
          {percentage}%
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {timeLabel}
        </Typography>
      </Stack>
    </Card>
  );
};

SlideCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  percentage: PropTypes.string.isRequired,
  timeLabel: PropTypes.string,
  color: PropTypes.oneOf(["green", "blue", "red"]),
  graph: PropTypes.node,
};

export default SlideCard;
