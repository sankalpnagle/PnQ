import PropTypes from "prop-types";
import React from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
} from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { BACKGROUND_COLORS } from "../../constants/colors";

const MonthlyQC2Table = ({ sortedRows, summary }) => {
  return (
    <TableContainer
      component={Paper}
      sx={{ overflowX: "auto", maxHeight: "70vh" }}
    >
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell
              sx={{
                fontWeight: 700,
                position: "sticky",
                left: 0,
                zIndex: 3,
                backgroundColor: "background.paper",
                color: "text.primary",
                minWidth: 120,
              }}
            >
              User
            </TableCell>
            <TableCell
              align="center"
              sx={{ fontWeight: 700, minWidth: 80, color: "text.primary" }}
            >
              Print Total
            </TableCell>
            <TableCell
              align="center"
              sx={{ fontWeight: 700, minWidth: 80, color: "text.primary" }}
            >
              Online Total
            </TableCell>
            <TableCell
              align="center"
              sx={{ fontWeight: 700, minWidth: 80, color: "text.primary" }}
            >
              Copy
            </TableCell>
            <TableCell
              align="center"
              sx={{ fontWeight: 700, minWidth: 80, color: "text.primary" }}
            >
              Total
            </TableCell>
            <TableCell
              align="center"
              sx={{
                fontWeight: 700,
                backgroundColor: "primary.dark",
                color: BACKGROUND_COLORS.white,
                minWidth: 100,
              }}
            >
              Net Total
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {sortedRows.map((u, index) => (
            <TableRow
              key={u.user}
              sx={{
                backgroundColor:
                  index % 2 === 0 ? "background.paper" : "grey.50",
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              {/* User */}
              <TableCell
                component="th"
                scope="row"
                sx={(theme) => ({
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  position: "sticky",
                  left: 0,
                  backgroundColor:
                    index % 2 === 0
                      ? theme.palette.background.paper
                      : theme.palette.grey[50],
                  zIndex: 2,
                  borderRight: `2px solid ${theme.palette.divider}`,
                })}
              >
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Box component="span">{u.user}</Box>
                  {index === 0 && (
                    <EmojiEventsIcon fontSize="small" color="warning" />
                  )}
                </Stack>
              </TableCell>

              {/* Print Total */}
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {u.printTotal || 0}
              </TableCell>

              {/* Online Total */}
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {u.onlineTotal || 0}
              </TableCell>

              {/* Copy */}
              <TableCell align="center">{u.copy || 0}</TableCell>

              {/* Total */}
              <TableCell align="center" sx={{ fontWeight: 600 }}>
                {u.total || 0}
              </TableCell>

              {/* Net Total */}
              <TableCell
                align="center"
                sx={{
                  fontWeight: 700,
                  fontSize: "1rem",
                  backgroundColor: "primary.dark",
                  color: BACKGROUND_COLORS.white,
                }}
              >
                {u.netTotal || 0}
              </TableCell>
            </TableRow>
          ))}

          {/* Summary Row */}
          <TableRow
            sx={{
              backgroundColor: "primary.dark",
              "& .MuiTableCell-root": {
                color: BACKGROUND_COLORS.white,
                fontWeight: 700,
                borderColor: "primary.main",
              },
            }}
          >
            <TableCell
              sx={{
                position: "sticky",
                left: 0,
                zIndex: 2,
                backgroundColor: "primary.dark",
                color: BACKGROUND_COLORS.white,
                borderRight: "2px solid",
                borderColor: "primary.main",
              }}
            >
              TOTAL
            </TableCell>
            <TableCell align="center">{summary.totalPrint}</TableCell>
            <TableCell align="center">{summary.totalOnline}</TableCell>
            <TableCell align="center">{summary.totalCopy}</TableCell>
            <TableCell align="center">{summary.totalArticles}</TableCell>
            <TableCell align="center" sx={{ fontSize: "1.1rem" }}>
              {summary.totalNet}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );
};

MonthlyQC2Table.propTypes = {
  sortedRows: PropTypes.array.isRequired,
  summary: PropTypes.object.isRequired,
};

export default MonthlyQC2Table;
