import PropTypes from "prop-types";
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Paper,
} from "@mui/material";

const BaseTable = ({
  columns = [],
  rows = [],
  rowProps,
  maxHeight = "70vh",
}) => {
  return (
    <Paper
      sx={{
        p: 2,
        borderRadius: 3,
        boxShadow: 4,
        maxHeight,
        overflow: "auto",
      }}
    >
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow sx={{ height: 32 }}>
            {columns.map((col) => (
              <TableCell
                key={col.id}
                sx={{
                  fontWeight: 700,
                  textTransform: "capitalize",
                  py: 0.5,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  position: "sticky",
                  top: 0,
                  zIndex: 10,
                }}
              >
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.length === 0 ? (
            <TableRow sx={{ height: 32 }}>
              <TableCell colSpan={columns.length} align="center">
                <Typography color="text.secondary">No records found</Typography>
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, idx) => (
              <TableRow
                key={idx}
                sx={{
                  "&:hover": {
                    backgroundColor: "action.hover",
                    transform: "scale(1.001)",
                    boxShadow: 1,
                  },
                  ...(idx % 2 ? { backgroundColor: "action.selected" } : {}),
                  transition: "all 0.2s ease",
                  ...(rowProps ? rowProps(row, idx) : {}),
                }}
              >
                {columns.map((col) => (
                  <TableCell key={col.id} sx={{ py: 0.5, px: 1.5 }}>
                    {col.render ? (
                      col.render(row[col.id], row)
                    ) : (
                      <Typography
                        noWrap
                        sx={{ maxWidth: 300 }}
                        title={row[col.id]}
                        variant="body2"
                      >
                        {row[col.id]}
                      </Typography>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Paper>
  );
};

BaseTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired, // key to map from row
      label: PropTypes.string.isRequired, // header label
      render: PropTypes.func, // optional custom renderer
    })
  ).isRequired,
  rows: PropTypes.arrayOf(PropTypes.object).isRequired, // array of data objects
  rowProps: PropTypes.func, // optional (row, index) => style object
  maxHeight: PropTypes.string, // max height for scrollable table
};

export default BaseTable;
