import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Checkbox,
  CircularProgress,
  IconButton,
  Tooltip,
  TextField,
  TableCell,
  MenuItem,
  Select,
  TableRow,
  TableBody,
  TableHead,
  Table,
  Button,
  useTheme,
} from "@mui/material";

// ** icon imports
import CheckIcon from "@mui/icons-material/Check";
import { Close } from "@mui/icons-material";
import RefreshIcon from "@mui/icons-material/Refresh";

// ** third party imports
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import StoreIcon from "@mui/icons-material/Store";
import { format } from "date-fns";
import CustomMultiSelect from "../../../../../@core/CustomMultiSelect";
import AcceptCompany from "../../../../../components/editArticle/AcceptCompany";
import MapExtraModal from "../../../../../components/editArticle/MapExtraModal";
import axiosInstance from "../../../../../../axiosConfig";
import DeleteConfirmationDialog from "../../../../../@core/DeleteConfirmationDialog";
import LinearIndeterminate from "../../../../../@core/LinearProgressBar";
import AnimatedTextBanner from "../../../../../@core/AnimatedText";
import useDropdowns from "../../../../../hooks/useDropdowns";
import useStore from "../../../../../store/store";
import { BACKGROUND_COLORS } from "../../../../../constants/colors";

const SecondSection = (props) => {
  const theme = useTheme();
  const { selectedClient, selectedArticle } = props;
  const articleDate = selectedArticle?.articleDate;
  const [selectedCompany, setSelectedCompany] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [tagData, setTagData] = useState([]);
  const [tagDataLoading, setTagDataLoading] = useState(false);

  const [saveLoading, setSaveLoading] = useState(false);

  const [editableTagData, setEditableTagData] = useState([]);
  const [modifiedRows, setModifiedRows] = useState([]);
  const [checkedRows, setCheckedRows] = useState([]);
  const [manuallyAddedCompanies, setManuallyAddedCompanies] = useState([]);
  const [openMapExtra, setOpenMapExtra] = useState(false);

  const [storedData, setStoredData] = useState({});
  const [openAcceptCompany, setOpenAcceptCompany] = useState(false);
  const [selectedRowForAccept, setSelectedRowForAccept] = useState(null);

  const articleId = !!selectedArticle && selectedArticle?.articleId;

  const fetchTagDetails = async () => {
    try {
      setTagDataLoading(true);

      const params = {
        articleId: articleId,
        clientId: selectedClient?.clientId,
      };
      const response = await axiosInstance.get(`/qc2PrintDetails`, {
        params,
      });
      if (response.data.responseData.statusCode === 1) {
        const order = ["Y", "Z", "P", "Q", "R", "N", "E"];
        let apiData = response.data.responseData.data.result || [];
        const sortedData = apiData.sort((a, b) => {
          const statusA = a.qc3Status;
          const statusB = b.qc3Status;

          const indexA = order.indexOf(statusA);
          const indexB = order.indexOf(statusB);

          if (indexA === -1) return 1;
          if (indexB === -1) return -1;

          return indexA - indexB;
        });
        setTagData(sortedData);
      }
    } catch (error) {
      console.log(error.message);
    } finally {
      setTagDataLoading(false);
    }
  };
  useEffect(() => {
    fetchTagDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId, selectedClient]);

  const { fetchCompanyData, companyData: companies } = useStore();

  useEffect(() => {
    fetchCompanyData(selectedClient?.clientId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const {
    tonesArray: reportingTones,
    subjectArray: subjects,
    subcategoryArray: categories,
    prominenceArray: prominences,
  } = useDropdowns();

  useEffect(() => {
    if (tagData.length > 0) {
      setEditableTagData(tagData);
    }
  }, [tagData]);

  const handleChange = (index, key, value) => {
    const updatedRow = {
      ...editableTagData[index],
      [key]: value,
      updateType: "U",
    };

    setEditableTagData((prevData) => {
      const newData = [...prevData];
      newData[index] = updatedRow;
      return newData;
    });

    setStoredData({
      data: updatedRow,
    });

    if (
      manuallyAddedCompanies.some(
        (row) =>
          row.companyId === updatedRow.companyId &&
          row.articleId === updatedRow.articleId
      )
    ) {
      setManuallyAddedCompanies((prevCompanies) => {
        const updatedCompanies = prevCompanies.map((row) =>
          row.companyId === updatedRow.companyId &&
            row.articleId === updatedRow.articleId
            ? updatedRow
            : row
        );
        return updatedCompanies;
      });

      setModifiedRows((prevRows) => [...prevRows, updatedRow]);
    }
  };

  const handleHeaderSpaceBlur = (index) => {
    const row = editableTagData[index];

    const manualProminenceValue = parseFloat(row.prominence);
    const updatedSpace = (row.space * manualProminenceValue).toFixed(2);
    const updatedRow = {
      ...row,
      totalSpace: parseFloat(updatedSpace),
    };
    const newData = [...editableTagData];
    newData[index] = updatedRow;
    setEditableTagData(newData);
  };

  const handleProminenceBlur = (index) => {
    const row = editableTagData[index];

    const manualProminenceValue = parseFloat(row.prominence);
    const updatedSpace = (row.space * manualProminenceValue).toFixed(2);
    const updatedRow = {
      ...row,
      totalSpace: parseFloat(updatedSpace),
    };
    const newData = [...editableTagData];
    newData[index] = updatedRow;
    setEditableTagData(newData);
  };

  useEffect(() => {
    const changedRows =
      editableTagData.length > 0 &&
      editableTagData.filter((row, index) => {
        const originalRow = tagData[index];
        if (!originalRow) return false;
        return Object.keys(row).some((key) => row[key] !== originalRow[key]);
      });

    // Include manually added companies in modifiedRows
    const allModifiedRows = changedRows
      ? [...changedRows, ...manuallyAddedCompanies]
      : [...manuallyAddedCompanies];

    setModifiedRows(allModifiedRows);
  }, [editableTagData, tagData, manuallyAddedCompanies]);

  const handleSaveClick = async () => {
    if (!(modifiedRows.length > 0)) {
      return toast.error("No data");
    }
    const invalidRows = modifiedRows.filter((row) =>
      [
        "reportingTone",
        "manualProminence",
        "reportingSubject",
        "headerSpace",
      ].some((field) => row[field] === null || row[field] === "Unknown")
    );

    if (invalidRows.length > 0) {
      toast.error(
        "Some rows have null values in tone, prominence, or subject."
      );
      return;
    }

    const camelCaseData = modifiedRows.map((i) => ({
      articleId,
      companyId: i.companyId,
      companyName: i.companyName,
      manualProminence: i.prominence,
      space: i.space,
      totalSpace: i.totalSpace,
      reportingTone: String(i.reportingTone),
      reportingSubject: i.reportingSubject,
      subcategory: i.subcategory,
      keyword: i.keyword,
      remarks: i.qc2Remark,
      detailSummary: i.detailSummary,
      updateType: i.updateType || "U",
    }));

    const data_send = {
      data: camelCaseData,
      qcType: "QC2",
    };

    try {
      setSaveLoading(true);

      const res = await axiosInstance.post(
        `/updateQc2ArticleFeedTagDetails`,
        data_send
      );

      if (res.data) {
        toast.success("Successfully saved changes!");
        fetchTagDetails();
      }

      setSaveLoading(false);
    } catch (error) {
      toast.error(error.message);
      setSaveLoading(false);
    }
  };

  useEffect(() => {
    const filtered = companies
      .filter((record) => selectedCompany.includes(record.companyId))
      .map((record) => ({
        value: record.companyId,
        label: record.companyName,
      }));

    setSelectedCompanies(filtered);
  }, [selectedCompany, companies]);

  // * adding multiple companies
  const [addLoading, setAddLoading] = useState(false);

  const handleAddCompanies = async () => {
    const rowData = editableTagData.length > 0 && editableTagData[0];

    const existingCompanyIds = editableTagData.map((item) => item.companyId);

    const uniqueCompanies = selectedCompanies.filter(
      (item) => !existingCompanyIds.includes(item.value)
    );

    const duplicates = selectedCompanies.length - uniqueCompanies.length;
    if (duplicates > 0) {
      toast.error(`${duplicates} duplicate record(s) removed`);
    }

    if (uniqueCompanies.length === 0) {
      toast.info("No new companies to add");
      return;
    }

    if (selectedCompany) {
      setAddLoading(true);
      try {
        const requestData = uniqueCompanies.map((item) => ({
          articleId,
          articleDate: format(articleDate, "yyyy-MM-dd"),
          companyId: item.value,
          companyName: item.label,
          manualProminence: Number(rowData.prominence),
          space: Number(rowData.space),
          totalSpace: Number(rowData.totalSpace),
          reportingTone: Number(rowData.reportingTone),
          reportingSubject: rowData.reportingSubject,
          subcategory: rowData.subcategory,
          keyword: rowData.keyword,
          qc2Remark: rowData.qc2Remark,
          detailSummary: rowData.detailSummary,
        }));
        const data = {
          data: requestData,
          qcType: "QC2",
        };
        const response = await axiosInstance.post(`/insertArticleDetail`, data);
        if (response.data.processStatus.statusCode === 1) {
          toast.success(
            response.data.processStatus.log.result.success[0]?.status
          );
          setSelectedCompany([]);
          setSelectedCompanies([]);
          fetchTagDetails();
        } else {
          toast(response.data.processStatus.log.result.errors[0]?.status);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setAddLoading(false);
      }
    } else {
      toast.error("No company Selected");
    }
  };

  const handleCheckboxChange = (row) => {
    const index = checkedRows.findIndex(
      (checkedRow) => checkedRow.companyId === row.companyId
    );
    if (index !== -1) {
      const updatedCheckedRows = [...checkedRows];
      updatedCheckedRows.splice(index, 1);
      setCheckedRows(updatedCheckedRows);
    } else {
      setCheckedRows([...checkedRows, row]);
    }
  };

  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDelete = async () => {
    try {
      const requestData = checkedRows.map((item) => ({
        updateType: "D",
        articleId,
        companyId: item.companyId,
      }));
      const request_data = {
        data: requestData,
        qcType: "QC2",
      };
      const response = await axiosInstance.post(
        `/updateQc2ArticleFeedTagDetails`,
        request_data
      );
      if (response.data.processStatus.statusCode === 1) {
        handleClose();
        fetchTagDetails();
        setSelectedCompanies([]);
        setCheckedRows([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleCopy = () => {
    if (!storedData?.data) {
      toast("No data to copy");
    }
    const copiedData = editableTagData.map((row) => {
      const updatedRow = { ...row };
      for (const key in storedData.data) {
        if (key !== "space" && key !== "companyId" && key !== "companyName") {
          updatedRow[key] = storedData.data[key];
        }
      }
      const manualProminenceValue = parseFloat(updatedRow.prominence);

      updatedRow.space = Number(
        (updatedRow.headerSpace * manualProminenceValue).toFixed(2)
      );

      return updatedRow;
    });
    setEditableTagData(copiedData);
    setStoredData({});
  };

  const [acceptRowId, setAcceptRowId] = useState(null);
  const handleAccept = async (row) => {
    if (row?.qc3Status === "N") {
      const i = row;
      const data = {
        articleId,
        companyId: i.companyId,
        companyName: i.companyName,
        manualProminence: i.manualProminence,
        space: i.space,
        totalSpace: i.totalSpace,
        reportingTone: i.reportingTone,
        reportingSubject: i.reportingSubject,
        subcategory: i.subcategory,
        keyword: i.keyword,
        remarks: i.qc2Remark,
        detailSummary: i.detailSummary,
        updateType: "U",
      };
      const data_send = {
        data: [data],
        qcType: "QC2",
      };
      try {
        setAcceptRowId(row.companyId);
        const res = await axiosInstance.post(
          "/updateQc2ArticleFeedTagDetails",
          data_send
        );
        if (res.data) {
          toast.success("Successfully saved changes!");
          fetchTagDetails();
        }
      } catch (error) {
        toast.error("Something went wrong");
      } finally {
        setAcceptRowId(false);
      }
    } else {
      try {
        setAcceptRowId(row.companyId);
        const requestData = [
          {
            articleId,
            companyId: row.companyId,
            companyName: row.companyName,
            manualProminence: row.manualProminence,
            space: row.space,
            totalSpace: row.totalSPace,
            reportingTone: row.reportingTone,
            reportingSubject: row.reportingSubject,
            subcategory: row.subcategory,
            keyword: row.keyword,
            remarks: row.qc2Remark,
            detailSummary: row.detailSummary,
            qc3Status: "Z",
          },
        ];
        const data = {
          data: requestData,
          qcType: "QC3",
        };
        const response = await axiosInstance.post("/insertArticleDetail", data);
        if (response.data.processStatus.statusCode === 1) {
          toast.success(`Record inserted.`);
          fetchTagDetails();
        } else {
          toast.error(response.data.processStatus.log.result.errors[0]?.status);
        }
      } catch (error) {
        toast.error("Something went wrong");
      } finally {
        setAcceptRowId(false);
      }
    }
  };

  const handleOpenAccept = (row) => {
    setSelectedRowForAccept(row);
    setOpenAcceptCompany((pre) => !pre);
  };

  const handleCloseAccept = () => {
    setSelectedRowForAccept(null);
    setOpenAcceptCompany(false);
  };

  // * show banner
  const [showBanner, setShowBanner] = useState(true);

  return (
    <Box sx={{ height: 450, px: 1 }}>
      <Box display={"flex"} alignItems={"center"} gap={1} flexWrap={"wrap"}>
        <Box>
          <CustomMultiSelect
            dropdownToggleWidth={300}
            dropdownWidth={300}
            keyId="companyId"
            keyName="companyName"
            options={companies}
            title="Company"
            selectedItems={selectedCompany}
            setSelectedItems={setSelectedCompany}
            height={30}
          />
        </Box>
        <Button onClick={handleAddCompanies} size="small" variant="outlined">
          add
        </Button>
        {!!checkedRows.length && (
          <Button
            onClick={handleClickOpen}
            size="small"
            variant="outlined"
            color="error"
          >
            delete
          </Button>
        )}
        <Button
          size="small"
          variant="outlined"
          disabled={saveLoading}
          onClick={handleSaveClick}
        >
          {" "}
          Save
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => setOpenMapExtra((prev) => !prev)}
        >
          {" "}
          Map Extra
        </Button>
        <Button onClick={handleCopy} size="small" variant="outlined">
          Copy
        </Button>
      </Box>

      {/* banner */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          position: "relative",
        }}
      >
        <Typography sx={{ fontSize: "0.9em", my: 1, whiteSpace: "nowrap" }}>
          Client: {selectedClient?.clientName || "No client selected"}
        </Typography>
        {showBanner && (
          <>
            {" "}
            <AnimatedTextBanner
              sentence="1. To calculate space after selecting or entering a value in the header space or prominence, click on refresh to get the calculation. 
        2. For copy editing, select at least one row."
            />
            <IconButton
              size="small"
              sx={{ position: "absolute", right: 0 }}
              onClick={() => setShowBanner((prev) => !prev)}
            >
              <Close />
            </IconButton>
          </>
        )}
      </Box>

      {(saveLoading || addLoading) && <LinearIndeterminate />}

      <Box sx={{ overflow: "scroll", height: "24rem" }}>
        <Table
          sx={{
            width: "100%",
            borderCollapse: "collapse",
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <TableHead
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 10,
              backgroundColor: "primary.main",
            }}
          >
            <TableRow sx={{ fontSize: "0.875rem", color: BACKGROUND_COLORS.white }}>
              <TableCell sx={{ padding: "0.5rem" }}>CompanyName</TableCell>
              <TableCell sx={{ padding: "0.5rem" }}>Action</TableCell>
              <TableCell sx={{ padding: "0.5rem" }}>Accept Company</TableCell>
              <TableCell sx={{ padding: "0.5rem", minWidth: "7rem" }}>
                Subject
              </TableCell>
              <TableCell sx={{ padding: "0.5rem" }}>HeaderSpace</TableCell>
              <TableCell sx={{ padding: "0.5rem", minWidth: "7rem" }}>
                Prominence
              </TableCell>
              <TableCell sx={{ padding: "0.5rem", minWidth: "5rem" }}>
                Space
              </TableCell>
              <TableCell sx={{ padding: "0.5rem", minWidth: "7rem" }}>
                Tone
              </TableCell>
              <TableCell sx={{ padding: "0.5rem" }}>Delete</TableCell>
              <TableCell sx={{ padding: "0.5rem", minWidth: "7rem" }}>
                SubCategory
              </TableCell>
              <TableCell sx={{ padding: "0.5rem" }}>Remarks</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tagDataLoading ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  sx={{ padding: "1rem", textAlign: "center" }}
                >
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : (
              editableTagData?.map((row, index) => (
                <TableRow
                  key={row.companyId + index}
                  sx={{
                    transition: "all 0.2s ease-in-out",
                    fontSize: "0.8rem",
                    border: `1px solid ${theme.palette.divider}`,
                  }}
                  className={
                    row.qc3Status === "Y" || row.qc3Status === "Z"
                      ? ""
                      : `qc3-${row.qc3Status}`
                  }
                >
                  <TableCell
                    sx={{
                      padding: "0.4rem",
                      height: 30,
                    }}
                  >
                    <Typography
                      sx={{ whiteSpace: "nowrap", fontSize: "0.9em" }}
                    >
                      {row.companyName}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    {row.qc3Status !== "Y" && row.qc3Status !== "Z" && (
                      <Tooltip title="Accept">
                        <IconButton
                          onClick={() => handleAccept(row)}
                          disabled={acceptRowId === row.companyId}
                        >
                          {acceptRowId === row.companyId ? (
                            <CircularProgress size={"1em"} />
                          ) : (
                            <CheckIcon sx={{ color: "primary.main" }} />
                          )}
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    {row.qc3Status === "N" && (
                      <IconButton onClick={() => handleOpenAccept(row)}>
                        <StoreIcon sx={{ color: "primary.main" }} />
                      </IconButton>
                    )}
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <Select
                      key={row.reportingSubject}
                      size="small"
                      value={row.reportingSubject}
                      onChange={(e) =>
                        handleChange(index, "reportingSubject", e.target.value)
                      }
                      fullWidth
                      sx={{ height: 25, fontSize: "0.9em" }}
                    >
                      <MenuItem value={null} sx={{ fontSize: "0.9em" }}>
                        select
                      </MenuItem>
                      {subjects.map((subject) => (
                        <MenuItem
                          key={subject.id}
                          value={subject.name}
                          sx={{ fontSize: "0.9em" }}
                        >
                          {subject.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <TextField
                      size="small"
                      fullWidth
                      InputProps={{
                        style: { height: 25, fontSize: "0.9em" },
                      }}
                      value={row.space}
                      type="number"
                      onChange={(e) =>
                        handleChange(index, "space", e.target.value)
                      }
                    />
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <Select
                      size="small"
                      key={row.prominence}
                      value={row.prominence}
                      onChange={(e) => {
                        handleChange(index, "prominence", e.target.value);
                      }}
                      fullWidth
                      sx={{ height: 25, fontSize: "0.9em" }}
                    >
                      <MenuItem value={null} sx={{ fontSize: "0.9em" }}>
                        select
                      </MenuItem>
                      {prominences.map((item) => (
                        <MenuItem
                          key={item.value}
                          value={item.value}
                          sx={{ fontSize: "0.9em" }}
                        >
                          {item.prominence}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => {
                          handleProminenceBlur(index);
                          handleHeaderSpaceBlur(index);
                        }}
                      >
                        <RefreshIcon />
                      </IconButton>
                      <TextField
                        size="small"
                        fullWidth
                        type="number"
                        disabled
                        InputProps={{
                          style: { height: 25, fontSize: "0.9em" },
                        }}
                        value={row.totalSpace}
                        onChange={(e) =>
                          handleChange(index, "totalSpace", e.target.value)
                        }
                      />
                    </Box>
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <Select
                      size="small"
                      value={row.reportingTone}
                      key={row.reportingSubject}
                      onChange={(e) =>
                        handleChange(index, "reportingTone", e.target.value)
                      }
                      fullWidth
                      sx={{ height: 25, fontSize: "0.9em" }}
                    >
                      <MenuItem value={null} sx={{ fontSize: "0.9em" }}>
                        select
                      </MenuItem>
                      {reportingTones.map((tone) => (
                        <MenuItem
                          key={tone.value}
                          value={tone.value}
                          sx={{ fontSize: "0.9em" }}
                        >
                          {tone.tonality}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <Checkbox
                      checked={checkedRows.some(
                        (checkedRow) => checkedRow.companyId === row.companyId
                      )}
                      onChange={() => handleCheckboxChange(row)}
                    />
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <Select
                      size="small"
                      value={row.subcategory}
                      key={row.subcategory}
                      onChange={(e) =>
                        handleChange(index, "subcategory", e.target.value)
                      }
                      fullWidth
                      sx={{ height: 25, fontSize: "0.9em" }}
                    >
                      <MenuItem value={null} sx={{ fontSize: "0.9em" }}>
                        select
                      </MenuItem>
                      {categories.map((cate) => (
                        <MenuItem
                          key={cate.id}
                          value={cate.name}
                          sx={{ fontSize: "0.9em" }}
                        >
                          {cate.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell sx={{ padding: "0.4rem", height: 30 }}>
                    <TextField
                      size="small"
                      fullWidth
                      type="text"
                      sx={{
                        // border: "1px solid black",
                        outline: "none",
                      }}
                      InputProps={{
                        style: { height: 25, fontSize: "0.9em" },
                      }}
                      value={row.remarks}
                      onChange={(e) =>
                        handleChange(index, "qc2Remark", e.target.value)
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Box>

      <DeleteConfirmationDialog
        open={open}
        onClose={handleClose}
        onDelete={handleDelete}
      />
      <AcceptCompany
        open={openAcceptCompany}
        handleClose={handleCloseAccept}
        articleType="print"
        selectedRow={selectedRowForAccept}
        setModifiedRows={setModifiedRows}
        setMainTableData={setEditableTagData}
        // setFetchTagDataAfterChange={setFetchTagDataAfterChange}
        articleId={articleId}
      />
      <MapExtraModal
        open={openMapExtra}
        handleClose={() => setOpenMapExtra(false)}
        clientId={selectedClient?.clientId || ""}
        articleId={articleId}
        articleType={"print"}
        setMainTableData={setEditableTagData}
        fetchTagDetails={fetchTagDetails}
        tableData={editableTagData}
      />
    </Box>
  );
};

SecondSection.propTypes = {
  selectedClient: PropTypes.object.isRequired,
  selectedArticle: PropTypes.array.isRequired,
};
export default SecondSection;
