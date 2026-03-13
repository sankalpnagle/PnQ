import PropTypes from "prop-types";
import {
  Paper,
  Box,
  Typography,
  Chip,
  Tooltip,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  IconButton,
} from "@mui/material";
import { useMemo } from "react";
import * as XLSX from "xlsx";
import DownloadIcon from "@mui/icons-material/Download";

const UniqueTracked = ({ tableData = [] }) => {
  const { uniqueCities, uniquePubGroups } = useMemo(() => {
    const cities = new Set();
    const pubs = new Set();
    for (const item of tableData) {
      if (item.cityName) cities.add(item.cityName);
      if (item.publicationName) pubs.add(item.publicationName);
    }
    return {
      uniqueCities: Array.from(cities),
      uniquePubGroups: Array.from(pubs),
    };
  }, [tableData]);

  const limit = 3;

  const handleExport = (type, data) => {
    const ws = XLSX.utils.json_to_sheet(
      data.map((x, i) => ({
        S_No: i + 1,
        Type: type,
        Name: x,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `${type} Data`);
    XLSX.writeFile(wb, `${type}Data.xlsx`);
  };

  const renderLimited = (arr, title) => {
    const shown = arr.slice(0, limit);
    const remaining = arr.length - limit;

    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {shown.map((x) => (
          <Chip key={x} label={x} size="small" />
        ))}
        {remaining > 0 && (
          <Tooltip
            title={
              <Box sx={{ maxHeight: 300, overflow: "auto", p: 1 }}>
                {/* Top Bar inside Tooltip */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography variant="subtitle2">
                    {title} ({arr.length})
                  </Typography>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => handleExport(title, arr)}
                  >
                    <DownloadIcon fontSize="small" />
                  </IconButton>
                </Box>

                {/* Table */}
                <Table size="small" sx={{ border: "1px solid #eee" }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>#</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{title}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {arr.map((x, i) => (
                      <TableRow key={x}>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell>{x}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            }
            placement="top"
            arrow
          >
            <Chip
              label={`+${remaining} more`}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Tooltip>
        )}
      </Box>
    );
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 3,
        mx: 2,
        mt: 1,
        flexWrap: "wrap",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="subtitle2" color="primary">
          <span style={{ fontWeight: 1000 }}>
            Cities ({uniqueCities.length}):
          </span>
        </Typography>
        {renderLimited(uniqueCities, "Tracked Cities")}
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="subtitle2" color="primary">
          <span style={{ fontWeight: 1000 }}>
            Publication Groups ({uniquePubGroups.length}):
          </span>
        </Typography>
        {renderLimited(uniquePubGroups, "Tracked Publications")}
      </Box>
    </Paper>
  );
};

UniqueTracked.propTypes = {
  tableData: PropTypes.array.isRequired,
};

export default UniqueTracked;
