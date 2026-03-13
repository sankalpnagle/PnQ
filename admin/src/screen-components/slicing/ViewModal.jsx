import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Grid,
  Paper,
  Box,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const formatKey = (key) =>
  key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

const renderValue = (value) => {
  if (Array.isArray(value)) {
    return (
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
        {value.map((item, index) => {
          if (item.name) {
            return <Chip key={index} label={item.name} size="small" />;
          } else if (item.keyword) {
            return <Chip key={index} label={item.keyword} size="small" />;
          } else if (item.publicationName) {
            return (
              <Chip key={index} label={item.publicationName} size="small" />
            );
          }

          return <Chip key={index} label={JSON.stringify(item)} size="small" />;
        })}
      </Box>
    );
  }

  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value);
  }

  return value || "-";
};

const ViewModal = ({ open, onClose, data = {}, title = "View Details" }) => {
  const safeData = data || {};

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontSize={"1em"}>
        {title}
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", right: 8, top: 8 }}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2} component={Paper} sx={{ p: 2 }}>
          {Object.entries(safeData).map(([key, value]) => (
            <Grid item xs={12} sm={6} key={key}>
              <Typography variant="caption" color="textSecondary">
                {formatKey(key)}
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {renderValue(value)}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default ViewModal;
