import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  useTheme,
  Divider,
  Tooltip,
  IconButton,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArticleIcon from "@mui/icons-material/Article";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import PropTypes from "prop-types";
import { Close } from "@mui/icons-material";

const StatusTable = ({ open, onClose = () => {}, logData = [] }) => {
  const theme = useTheme();

  return (
    <BaseSlideModal open={open} onClose={onClose} sx={{ p: 2 }}>
      {/* header */}
      <Box className="flex-box" justifyContent="space-between">
        <Typography variant="h5" gutterBottom color="primary">
          📰 Article Copy Logs
        </Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </Box>
      {logData.map((log) => (
        <Accordion
          key={log.parentId}
          sx={{
            borderRadius: 2,
            backgroundColor: theme.palette.background.paper,
            mb: 2,
            boxShadow: theme.shadows[1],
          }}
          expanded
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon color="primary" />}>
            <Box display="flex" alignItems="center" gap={1}>
              <ArticleIcon color="primary" />
              <Typography variant="subtitle1" fontWeight={600}>
                Parent ID: {log.parentId}
              </Typography>
            </Box>
          </AccordionSummary>

          <AccordionDetails sx={{ p: 0 }}>
            <Divider />
            <Table size="small">
              <TableHead sx={{ backgroundColor: theme.palette.grey[100] }}>
                <TableRow>
                  <TableCell>
                    <Typography fontWeight={600}>Article ID</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600}>Status</Typography>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {log.childIds.map((child, index) => {
                  const isExists =
                    child.updateStatus.includes("already Exists");

                  return (
                    <TableRow
                      key={child.articleId}
                      sx={{
                        backgroundColor:
                          index % 2 === 0 ? theme.palette.grey[50] : "white",
                      }}
                    >
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <ArticleIcon fontSize="small" color="action" />
                          <Typography variant="body2">
                            {child.articleId}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        {isExists ? (
                          <Chip
                            icon={
                              <Tooltip title="Already Exists">
                                <WarningAmberRoundedIcon
                                  sx={{ fontSize: 18 }}
                                  color="warning"
                                />
                              </Tooltip>
                            }
                            label={child.updateStatus}
                            variant="outlined"
                            sx={{
                              backgroundColor: theme.palette.warning.light,
                              color: theme.palette.warning.dark,
                              fontWeight: 500,
                              borderColor: theme.palette.warning.main,
                            }}
                          />
                        ) : (
                          <Typography variant="body2">
                            {child.updateStatus}
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </AccordionDetails>
        </Accordion>
      ))}
    </BaseSlideModal>
  );
};

StatusTable.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  logData: PropTypes.array,
};
export default StatusTable;
