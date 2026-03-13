import PropTypes from "prop-types";
import * as React from "react";
import toast from "react-hot-toast";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { TableVirtuoso } from "react-virtuoso";
import { Checkbox, IconButton, Tooltip, Typography } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import axiosInstance from "../../../../axiosConfig";
import LinearIndeterminate from "../../../@core/LinearProgressBar";
import { getTonality } from "../../../utils/getTonality";
import { getProminence } from "../../../utils/getProminence";
import editableCells from "../../../components/table/editableCells";
import { getRowClass } from "../../../utils/getRowClass";
import CellModal from "../../../components/research-components/CellModal";
import { getQc3RowClass } from "../../../utils/getQc3RowClass";
import { printColumns as defaultPrintColumns } from "../../../constants/tableColumns";

const getColumns = () => {
  const saved = localStorage.getItem("printTableColumns");
  if (saved) {
    return JSON.parse(saved).filter((col) => !col.hidden);
  }
  return defaultPrintColumns;
};

const columns = getColumns();

const VirtuosoTableComponents = {
  Scroller: React.forwardRef((props, ref) => (
    <TableContainer component={Paper} {...props} ref={ref} />
  )),
  Table: React.forwardRef((props, ref) => (
    <Table
      {...props}
      ref={ref}
      sx={{ borderCollapse: "collapse", tableLayout: "fixed" }}
    />
  )),
  TableHead: React.forwardRef((props, ref) => (
    <TableHead {...props} ref={ref} />
  )),
  TableRow: React.forwardRef((props, ref) => (
    <TableRow {...props} ref={ref} />
  )),
  TableBody: React.forwardRef((props, ref) => (
    <TableBody {...props} ref={ref} />
  )),
};

VirtuosoTableComponents.Scroller.displayName = "VirtuosoTableScroller";
VirtuosoTableComponents.Table.displayName = "VirtuosoTable";
VirtuosoTableComponents.TableHead.displayName = "VirtuosoTableHead";
VirtuosoTableComponents.TableRow.displayName = "VirtuosoTableRow";
VirtuosoTableComponents.TableBody.displayName = "VirtuosoTableBody";


// Fixed header content rendering
function fixedHeaderContent(
  rows = [],
  selectedRowData = [],
  handleMasterCheckboxChange = () => { },
  handleSort = () => { }
) {
  return (
    <TableRow sx={{ backgroundColor: "primary.main", color: "primary.contrastText" }}>
      <TableCell
        sx={{
          width: 50,
          whiteSpace: "nowrap",
          padding: "4px 8px",
          lineHeight: 1,
          position: "sticky",
          left: 0,
          color: "primary.contrastText",
          border: "none",
          background: "transparent",
        }}
      >
        <Checkbox
          size="small"
          sx={{
            color: "primary.contrastText",
            "&.Mui-checked": {
              color: "primary.main",
            },
            "&.MuiCheckbox-root.Mui-checked": {
              color: "primary.contrastText",
            },
            "&:hover": {
              backgroundColor: "transparent",
            },
          }}
          checked={selectedRowData?.length === rows.length}
          onChange={handleMasterCheckboxChange}
        />
      </TableCell>
      <TableCell
        sx={{
          width: 50,
          whiteSpace: "nowrap",
          padding: "4px 8px",
          lineHeight: 1,
          position: "sticky",
          left: 50,
          color: "primary.contrastText",
          border: "none",
          background: "transparent",
        }}
      >
        Edit
      </TableCell>
      {columns.map((column) => (
        <TableCell
          key={column.dataKey}
          variant="head"
          align={column.numeric ? "right" : "left"}
          style={{ width: column.width }}
          sx={{
            whiteSpace: "nowrap",
            padding: "4px 8px",
            lineHeight: 1,
            fontSize: "0.8em",
            cursor: "pointer",
            color: "primary.contrastText",
            border: "none",
            background: "transparent",
          }}
          onClick={() => handleSort(column.dataKey)}
        >
          {column.label}
          {column.label && (
            <KeyboardArrowDownIcon
              sx={{ color: "primary.contrastText" }}
              fontSize="0.8em"
            />
          )}
        </TableCell>
      ))}
    </TableRow>
  );
}

export default function ReactVirtualizedTable({
  rows = [],
  selectedRowData = [],
  handleMasterCheckboxChange = () => { },
  handleRowSelect = () => { },
  handleSort = () => { },
  tableRowClick = () => { },
  highlightRows = [],
  setUpdatedRows = () => { },
  setTableData = () => { },
  setHighlightedUpdatedRows = () => { },
  setDifferData = () => { },
}) {
  const [loading, setLoading] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [fields, setFields] = React.useState({});
  const [key, setKey] = React.useState("");
  const tappingMode = localStorage.getItem("tapMode") || "singleClick";
  const handleViewOpen = async (id) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(`/encryptId?articleId=${id}`);
      if (response.data.responseData.statusCode === 1) {
        const link = response.data.responseData.data.result;
        window.open(`/articleView/download-file/${link}`, "_blank");
      }
    } catch (error) {
      toast.error("Error while opening the link.");
    } finally {
      setLoading(false);
    }
  };

  const handleCellClick = (row, localKey, tapMode) => {
    if (tappingMode !== tapMode) return;
    const isEditable = editableCells(localKey);
    if (!isEditable) return;
    setFields({
      ...row,
    });
    setKey(localKey);
    setOpen(true);
  };
  function rowContent(_index, row) {
    const isRowUpdated = highlightRows.some(
      (updatedRow) => JSON.stringify(updatedRow) === JSON.stringify(row)
    );
    return (
      <React.Fragment>
        <TableCell
          sx={{
            whiteSpace: "nowrap",
            padding: "4px 8px",
            margin: 0,
            lineHeight: 1,
            position: "sticky",
            left: 0,
            backgroundColor: "background.default",
          }}
        >
          <Checkbox
            size="small"
            checked={selectedRowData.includes(row)}
            onChange={() => handleRowSelect(row)}
          />
        </TableCell>
        <TableCell
          sx={{
            whiteSpace: "nowrap",
            padding: "4px 8px",
            margin: 0,
            lineHeight: 1,
            position: "sticky",
            left: 50,
            backgroundColor: "background.default",
          }}
        >
          <IconButton
            size="small"
            color="primary"
            onClick={() => tableRowClick(row)}
          >
            <EditNoteIcon />
          </IconButton>
        </TableCell>
        {columns.map((column) => (
          <Tooltip key={column.dataKey} title={row[column.dataKey]}>
            <TableCell
              align={column.numeric ? "right" : "left"}
              sx={{
                padding: "4px 8px",
                margin: 0,
                lineHeight: 1,
                backgroundColor:
                  (isRowUpdated && "#b1f0be") ||
                  (selectedRowData.includes(row) && "#ffeeba"),
              }}
              className={`${selectedRowData.includes(row) ? "selected-row" : ""
                } ${highlightRows.includes(row) ? "updated-row" : ""
                } ${getQc3RowClass(row?.qc2Status, row?.qc3Status)} ${getRowClass(
                  row
                )}`}
              onClick={() =>
                handleCellClick(row, column.dataKey, "singleClick")
              }
              onDoubleClick={() =>
                handleCellClick(row, column.dataKey, "doubleClick")
              }
            >
              {column.dataKey === "link" ? (
                <Typography
                  component="button"
                  onClick={() => handleViewOpen(row.articleId)}
                  sx={{
                    all: "unset",
                    cursor: "pointer",
                    fontSize: "0.8em",
                    color: "primary.main",
                    textDecoration: "underline",
                    "&:hover": {
                      textDecoration: "none",
                      color: "primary.dark",
                    },
                    "&:focus": {
                      outline: "none",
                    },
                  }}
                >
                  Link
                </Typography>
              ) : (
                <Typography
                  variant="body2"
                  sx={{
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    textOverflow: "ellipsis",
                    overflow: "hidden",
                    fontSize: "0.8em",
                  }}
                >
                  {(column.dataKey === "reportingTone" &&
                    getTonality(row[column.dataKey], false)) ||
                    (column.dataKey === "manualProminence" &&
                      getProminence(row[column.dataKey], false)) ||
                    row[column.dataKey]}
                </Typography>
              )}
            </TableCell>
          </Tooltip>
        ))}
      </React.Fragment>
    );
  }

  return (
    <Paper style={{ height: 700, width: "100%" }}>
      {loading && <LinearIndeterminate />}
      <TableVirtuoso
        data={rows}
        components={VirtuosoTableComponents}
        computeItemKey={(_index, row) =>
          row?.articleId != null && row?.companyId != null
            ? `${row.articleId}-${row.companyId}`
            : _index
        }
        fixedHeaderContent={() =>
          fixedHeaderContent(
            rows,
            selectedRowData,
            handleMasterCheckboxChange,
            handleSort
          )
        }
        itemContent={rowContent}
      />
      <CellModal
        open={open}
        setOpen={setOpen}
        fields={fields}
        setUpdatedRows={setUpdatedRows}
        setTableData={setTableData}
        articleType="articleId"
        setHighlightedUpdatedRows={setHighlightedUpdatedRows}
        setDifferData={setDifferData}
        testKey={key}
      />
    </Paper>
  );
}

ReactVirtualizedTable.propTypes = {
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      company: PropTypes.string.isRequired,
      headline: PropTypes.string.isRequired,
      publication: PropTypes.string.isRequired,
      link: PropTypes.string.isRequired,
      author: PropTypes.string.isRequired,
      remarks: PropTypes.string,
      prominence: PropTypes.string,
      tone: PropTypes.string,
      subject: PropTypes.string,
      keyword: PropTypes.string,
      summary: PropTypes.string,
      subCategory: PropTypes.string,
      HeadSummary: PropTypes.string,
      qc1: PropTypes.string,
      qc2: PropTypes.string,
      socialFeedId: PropTypes.string,
      companyId: PropTypes.string,
      feedDate: PropTypes.instanceOf(Date),
      uploadDate: PropTypes.instanceOf(Date),
      continent: PropTypes.string,
      country: PropTypes.string,
      state: PropTypes.string,
      language: PropTypes.string,
      hasImage: PropTypes.bool,
      hasVideo: PropTypes.bool,
      qc1By: PropTypes.string,
      qc1On: PropTypes.instanceOf(Date),
      qc2By: PropTypes.string,
      qc2On: PropTypes.instanceOf(Date),
      partialQcBy: PropTypes.string,
      partialQcOn: PropTypes.instanceOf(Date),
      qc3Status: PropTypes.string,
    })
  ),
  selectedRowData: PropTypes.arrayOf(PropTypes.object),
  handleMasterCheckboxChange: PropTypes.func,
  handleRowSelect: PropTypes.func,
  handleSort: PropTypes.func,
  tableRowClick: PropTypes.func,
  highlightRows: PropTypes.array,
  setUpdatedRows: PropTypes.func,
  setTableData: PropTypes.func,
  setHighlightedUpdatedRows: PropTypes.func,
  setDifferData: PropTypes.func,
};
