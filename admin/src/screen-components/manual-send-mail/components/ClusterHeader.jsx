import {
  Box,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import BusinessIcon from "@mui/icons-material/Business";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PropTypes from "prop-types";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const ClusterHeader = ({ cluster, onEditDivision }) => {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      alignItems={{ xs: "flex-start", sm: "center" }}
      justifyContent="space-between"
      sx={{ width: "100%" }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <BusinessIcon color="primary" fontSize="small" />
        <Box>
          <Typography fontWeight={600} variant="subtitle1">
            {cluster.division || "Unnamed Division"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Sort order • {cluster.sortOrder ?? "—"}
          </Typography>
        </Box>
      </Box>
      <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
        <Chip
          icon={
            cluster.showInNavigation ? (
              <VisibilityIcon />
            ) : (
              <VisibilityOffIcon />
            )
          }
          label={`Navigation: ${
            cluster.showInNavigation ? "Enabled" : "Hidden"
          }`}
          size="small"
          color={cluster.showInNavigation ? "success" : "default"}
          variant={cluster.showInNavigation ? "filled" : "outlined"}
        />
        <Chip
          icon={cluster.showInMailer ? <CheckCircleIcon /> : <CancelIcon />}
          label={`Mailer: ${cluster.showInMailer ? "Enabled" : "Hidden"}`}
          size="small"
          color={cluster.showInMailer ? "success" : "default"}
          variant={cluster.showInMailer ? "filled" : "outlined"}
        />
        <Tooltip title="Edit division">
          <IconButton
            size="small"
            color="primary"
            onClick={onEditDivision}
            sx={{
              "&:hover": {
                backgroundColor: "primary.light",
                color: BACKGROUND_COLORS.white,
              },
            }}
          >
            <EditNoteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  );
};

ClusterHeader.propTypes = {
  cluster: PropTypes.object.isRequired,
  onEditDivision: PropTypes.func.isRequired,
};

export default ClusterHeader;
