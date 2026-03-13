import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  InputAdornment,
  IconButton,
  Popover,
} from "@mui/material";
import { GridView } from "@mui/icons-material";
import PropTypes from "prop-types";

const PrintClusterTablePopover = ({ printClusterData }) => {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleOpen = (event) => {
    if (printClusterData.length) {
      setAnchorEl(event.currentTarget);
    }
  };

  const handleClose = () => setAnchorEl(null);

  const open = Boolean(anchorEl);
  const id = open ? "print-cluster-popover" : undefined;

  return (
    <InputAdornment position="end">
      <IconButton
        aria-describedby={id}
        onClick={handleOpen}
        color={printClusterData.length ? "primary" : "default"}
      >
        <GridView />
      </IconButton>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        PaperProps={{ sx: { p: 2, maxWidth: 600 } }}
      >
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                  <strong>City Name</strong>
                </TableCell>
                <TableCell>
                  <strong>City ID</strong>
                </TableCell>
                <TableCell>
                  <strong>Publication Group IDs</strong>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {printClusterData?.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>{row.cityName}</TableCell>
                  <TableCell>{row.cityId}</TableCell>
                  <TableCell>
                    {row.publicationGroups
                      ?.map((p) => `${p.name} (${p.pubGroupId})`)
                      .join(", ")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Popover>
    </InputAdornment>
  );
};

PrintClusterTablePopover.propTypes = {
  printClusterData: PropTypes.array.isRequired,
};
export default PrintClusterTablePopover;
