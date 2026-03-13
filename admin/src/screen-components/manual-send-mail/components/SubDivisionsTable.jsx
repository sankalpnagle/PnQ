import {
  Box,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import CategoryIcon from "@mui/icons-material/Category";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const SubDivisionsTable = ({ subDivisions, onEditSubDivision }) => {
  return (
    <TableContainer
      component={Box}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        backgroundColor: "background.paper",
        boxShadow: 1,
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: "action.hover" }}>
            <TableCell width={56} sx={{ fontWeight: 600 }}>
              Edit
            </TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Sub Division</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Company ID</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Company Name</TableCell>
            <TableCell align="center" sx={{ fontWeight: 600 }}>
              Display Navigation
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {subDivisions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} align="center">
                No sub divisions configured for this division.
              </TableCell>
            </TableRow>
          ) : (
            subDivisions.map((sub, subIdx) => (
              <TableRow
                key={`${sub.companyId}-${subIdx}`}
                sx={{
                  "&:hover": {
                    backgroundColor: "action.hover",
                  },
                }}
              >
                <TableCell>
                  <Tooltip title="Edit sub-division">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => onEditSubDivision(subIdx)}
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
                </TableCell>
                <TableCell>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                    }}
                  >
                    <CategoryIcon fontSize="small" color="action" />
                    {sub.subDivision || "—"}
                  </Box>
                </TableCell>
                <TableCell>{sub.companyId || "—"}</TableCell>
                <TableCell>{sub.companyName || "—"}</TableCell>
                <TableCell align="center">
                  <Chip
                    icon={
                      sub.displayNavigation ? (
                        <VisibilityIcon />
                      ) : (
                        <VisibilityOffIcon />
                      )
                    }
                    label={sub.displayNavigation ? "Yes" : "No"}
                    size="small"
                    color={sub.displayNavigation ? "success" : "default"}
                    variant={sub.displayNavigation ? "filled" : "outlined"}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default SubDivisionsTable;


