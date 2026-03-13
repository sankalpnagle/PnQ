import { EditAttributesOutlined } from "@mui/icons-material";
import {
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Pagination,
  useMediaQuery,
  Box,
  Paper,
  Select,
  MenuItem,
  Stack,
  FormControl,
  InputLabel,
  Tooltip,
  IconButton,
} from "@mui/material";
import { IoIosArrowRoundDown, IoIosArrowRoundUp } from "react-icons/io";
import PropTypes from "prop-types";
import { useState } from "react";
import TotalRecordsCard from "../../@core/TotalRecords";
import StatControl from "./error/StatControl";
import { BACKGROUND_COLORS } from "../../constants/colors";

const RECORDS_PER_PAGE = 100;
const RECORDS_PER_PAGE_OPTIONS = [50, 100, 200];

const ErrorTable = ({
  errorList,
  sortBy,
  sortOrder,
  handleSort,
  handleRowClick,
  setFromDate,
}) => {
  const [recordsPerPage, setRecordsPerPage] = useState(100);
  const [page, setPage] = useState(1);
  const isLargeScreen = useMediaQuery("(min-width:1024px)");

  const handleChangePage = (_, value) => {
    setPage(value);
  };
  const handleRecordsPerPageChange = (e) => {
    setRecordsPerPage(e.target.value);
    setPage(1);
  };

  const paginatedData = errorList.slice(
    (page - 1) * RECORDS_PER_PAGE,
    page * RECORDS_PER_PAGE
  );

  const half = Math.ceil(RECORDS_PER_PAGE / 2);
  const firstHalf = paginatedData.slice(0, half);
  const secondHalf = paginatedData.slice(half);

  const totalPages = Math.ceil(errorList.length / RECORDS_PER_PAGE);

  const renderTable = (data) => (
    <Table size="small" sx={{ tableLayout: "fixed", width: "100%" }}>
      <TableHead>
        <TableRow>
          <TableCell
            size="small"
            sx={{
              color: BACKGROUND_COLORS.white,
              position: "sticky",
              left: 0,
              width: 40,
              minWidth: 40,
              maxWidth: 40,
              padding: "4px",
              textAlign: "center",
            }}
          >
            Edit
          </TableCell>

          <TableCell
            size="small"
            sx={{ color: BACKGROUND_COLORS.white, cursor: "pointer", width: 150 }}
            onClick={() => handleSort("date")}
          >
            <Box display="flex" alignItems="center">
              Date
              {sortBy === "date" && (
                <span style={{ display: "flex" }}>
                  <IoIosArrowRoundUp
                    style={{ color: sortOrder === "asc" ? "green" : "red" }}
                  />
                  <IoIosArrowRoundDown
                    style={{ color: sortOrder === "asc" ? "red" : "green" }}
                  />
                </span>
              )}
            </Box>
          </TableCell>

          <TableCell
            size="small"
            sx={{
              color: BACKGROUND_COLORS.white,
              fontSize: "0.9rem",
              width: 150,
              minWidth: 150,
              maxWidth: 150,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Publication
          </TableCell>

          <TableCell size="small" sx={{ color: BACKGROUND_COLORS.white }}>
            link
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {data.map((row, index) => (
          <TableRow key={row.articleLink}>
            <TableCell
              size="small"
              sx={{
                position: "sticky",
                left: 0,
                background: "white",
                fontSize: "0.8rem",
                width: 40,
                minWidth: 40,
                maxWidth: 40,
                padding: "4px",
                textAlign: "center",
              }}
            >
              <IconButton
                size="small"
                onClick={() => handleRowClick(row, index)}
                color="primary"
              >
                <EditAttributesOutlined />
              </IconButton>
            </TableCell>

            <TableCell
              size="small"
              sx={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                fontSize: "0.8rem",
                fontFamily: "nunito",
                width: 150,
              }}
            >
              <span>{row.feedDate?.replace("T", " ") ?? "N/A"}</span>
            </TableCell>
            <TableCell
              size="small"
              sx={{
                fontSize: "0.8rem",
                fontFamily: "nunito",
                width: 150,
                minWidth: 150,
                maxWidth: 150,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              <Tooltip title={row.publicationName}>
                {row.publicationName}
              </Tooltip>
            </TableCell>

            <TableCell
              size="small"
              sx={{
                fontSize: "0.8rem",
                fontFamily: "nunito",
                maxWidth: 1000,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              <Tooltip title={row.link}>
                <Link href={row.link} target="_blank" rel="noopener noreferrer">
                  {row.link}
                </Link>
              </Tooltip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <>
      <Stack direction="row" alignItems={"center"} gap={1} mb={2}>
        <TotalRecordsCard
          totalRecords={errorList.length}
          tClass="top-[10%] my-1"
        />
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <InputLabel id="records-per-page-label">Records</InputLabel>
          <Select
            labelId="records-per-page-label"
            label="Records"
            value={recordsPerPage}
            onChange={handleRecordsPerPageChange}
            size="small"
          >
            {RECORDS_PER_PAGE_OPTIONS.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <StatControl stats={errorList} />
      </Stack>
      {isLargeScreen ? (
        <Box display="flex" gap={4} width="100%">
          <Box width={"50%"}>
            <Paper sx={{ width: "100%" }}>{renderTable(firstHalf)}</Paper>
          </Box>
          <Box width={"50%"}>
            <Paper sx={{ width: "100%" }}>{renderTable(secondHalf)}</Paper>
          </Box>
        </Box>
      ) : (
        <Box>{renderTable(paginatedData)}</Box>
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: 4,
        }}
      >
        <Pagination
          count={totalPages}
          page={page}
          onChange={handleChangePage}
          color="primary"
        />
      </Box>
    </>
  );
};

ErrorTable.propTypes = {
  errorList: PropTypes.arrayOf(
    PropTypes.shape({
      articleLink: PropTypes.string.isRequired,
      feedDate: PropTypes.string.isRequired,
      publicationName: PropTypes.string.isRequired,
      searchLink: PropTypes.string.isRequired,
    })
  ).isRequired,
  sortBy: PropTypes.string.isRequired,
  sortOrder: PropTypes.string.isRequired,
  handleSort: PropTypes.func.isRequired,
  handleRowClick: PropTypes.func.isRequired,
};

export default ErrorTable;
