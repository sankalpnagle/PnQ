import PropTypes from "prop-types";
import {
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Box,
  Link,
} from "@mui/material";
import { url_mongo } from "../../../constants/baseUrl";

const ResearchTable = (props) => {
  const { data = [], loading } = props;

  return (
    <TableContainer component={Paper} sx={{ marginTop: 2 }}>
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <CircularProgress />
        </Box>
      ) : (
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>File Name</TableCell>
              <TableCell>Media Type</TableCell>
              <TableCell>ByPass</TableCell>
              <TableCell>File Date</TableCell>
              <TableCell>File Status</TableCell>
              <TableCell>File Link</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.length ? (
              data.map((row) => (
                <TableRow key={row?.jobId}>
                  <TableCell>{row.jobFileName}</TableCell>
                  <TableCell>{row.mediaType}</TableCell>
                  <TableCell>
                    {(row.byPassQc2 === "N" && "No") ||
                      (row.byPassQc2 === "Y" && "Yes") ||
                      row.byPassQc2}
                  </TableCell>
                  <TableCell>{row.jobDate.replace("T", " ")}</TableCell>
                  <TableCell>{row.jobStatus}</TableCell>
                  <TableCell>
                    {row?.jobStatus === "Completed" && (
                      <Link target="_blank" href={url_mongo + row.fileLink}>
                        Link
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No data found for this search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
    </TableContainer>
  );
};

ResearchTable.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      fileName: PropTypes.string,
      fileDate: PropTypes.string,
      fileStatus: PropTypes.string,
    })
  ),
  loading: PropTypes.bool.isRequired,
};
export default ResearchTable;
