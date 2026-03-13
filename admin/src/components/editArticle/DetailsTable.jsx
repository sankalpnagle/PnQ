import PropTypes from "prop-types";
import {
  Card,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Tooltip,
  IconButton,
  Typography,
  CircularProgress,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";
import StoreIcon from "@mui/icons-material/Store";
import { BACKGROUND_COLORS, TASK_STATUS_COLORS } from "../../constants/colors";

const DetailTable = ({
  cellHeaders,
  editableTagData,
  subjects,
  prominences,
  reportingTones,
  handleDeleteClick,
  handleAccept,
  handleOpenAccept,
  handleChange,
  loadingRowId,
}) => (
  <Card sx={{ overflow: "scroll", height: 500 }}>
    <Table>
      <TableHead
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backgroundColor: "primary.main",
        }}
      >
        <TableRow sx={{ fontSize: "0.875rem", color: BACKGROUND_COLORS.white }}>
          {cellHeaders.map((cell) => (
            <TableCell key={cell} sx={{ padding: "0.5rem" }}>
              {cell}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>

      <TableBody sx={{ fontSize: "0.875rem" }}>
        {editableTagData.map((item, index) => (
          <TableRow
            key={item.socialFeedId + item.companyId}
            className={`${"qc3-" + item.qc3Status}`}
          >
            <TableCell
              onClick={() => handleDeleteClick(item)}
              sx={{ padding: "0.4rem", height: 30, color: TASK_STATUS_COLORS.rejected }}
            >
              <CloseIcon />
            </TableCell>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              {item.companyName}
            </TableCell>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              {item.qc3Status !== "Y" && item.qc3Status !== "Z" && (
                <Tooltip title="Accept">
                  <IconButton
                    onClick={() => handleAccept(item)}
                    disabled={loadingRowId === item.companyId}
                  >
                    {loadingRowId === item.companyId ? (
                      <CircularProgress size={"1em"} />
                    ) : (
                      <CheckIcon />
                    )}
                  </IconButton>
                </Tooltip>
              )}
            </TableCell>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              {item.qc3Status === "N" && (
                <IconButton onClick={() => handleOpenAccept(item)}>
                  <StoreIcon />
                </IconButton>
              )}
            </TableCell>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              <Select
                value={item.reportingSubject}
                onChange={(e) =>
                  handleChange(index, "reportingSubject", e.target.value)
                }
                size="small"
                fullWidth
                sx={{ height: 25, fontSize: "0.9em" }}
              >
                <MenuItem value={null}>select</MenuItem>
                {subjects.map((subject) => (
                  <MenuItem value={subject.name} key={subject.id}>
                    {subject.name}
                  </MenuItem>
                ))}
              </Select>
            </TableCell>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              <Select
                value={item.prominence}
                onChange={(e) =>
                  handleChange(index, "prominence", e.target.value)
                }
                size="small"
                fullWidth
                sx={{ height: 25, fontSize: "0.9em" }}
              >
                <MenuItem value={null}>select</MenuItem>
                {prominences.map((p, i) => (
                  <MenuItem value={p.value} key={p.value + i}>
                    {p.prominence}
                  </MenuItem>
                ))}
              </Select>
            </TableCell>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              <Select
                value={item.reportingTone}
                onChange={(e) =>
                  handleChange(index, "reportingTone", e.target.value)
                }
                size="small"
                fullWidth
                sx={{ height: 25, fontSize: "0.9em" }}
              >
                <MenuItem value={null}>select</MenuItem>
                {reportingTones.map((tone, i) => (
                  <MenuItem value={tone.value} key={tone.value + i}>
                    {tone.tonality}
                  </MenuItem>
                ))}
              </Select>
            </TableCell>

            <Tooltip title={item.detailSummary}>
              <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                <Typography
                  style={{
                    display: "-webkit-box",
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    WebkitLineClamp: 1,
                  }}
                >
                  {item.detailSummary}
                </Typography>
              </TableCell>
            </Tooltip>

            <TableCell sx={{ padding: "0.4rem", height: 30 }}>
              <TextField
                type="text"
                size="small"
                fullWidth
                InputProps={{
                  style: { height: 25, fontSize: "0.9em" },
                }}
                value={item.remarks}
                onChange={(e) => handleChange(index, "remarks", e.target.value)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Card>
);

DetailTable.propTypes = {
  cellHeaders: PropTypes.arrayOf(PropTypes.string).isRequired,
  editableTagData: PropTypes.arrayOf(PropTypes.object).isRequired,
  subjects: PropTypes.arrayOf(PropTypes.object).isRequired,
  prominences: PropTypes.arrayOf(PropTypes.object).isRequired,
  reportingTones: PropTypes.arrayOf(PropTypes.object).isRequired,
  handleDeleteClick: PropTypes.func.isRequired,
  handleAccept: PropTypes.func.isRequired,
  handleOpenAccept: PropTypes.func.isRequired,
  handleChange: PropTypes.func.isRequired,
  loadingRowId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default DetailTable;
