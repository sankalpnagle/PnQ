import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Paper,
  TableHead,
  Checkbox,
  CircularProgress,
  Divider,
  IconButton,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

// ** third party imports
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import axiosInstance from "../../../../../axiosConfig";
import DeleteConfirmationDialog from "../../../../@core/DeleteConfirmationDialog";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import LinearIndeterminate from "../../../../@core/LinearProgressBar";
import { format } from "date-fns";
import useStore from "../../../../store/store";
import useDropdowns from "../../../../hooks/useDropdowns";
import { BACKGROUND_COLORS } from "../../../../constants/colors";

const SecondSection = (props) => {
  const {
    selectedClient,
    selectedArticle,
    editedSingleArticle,
    tableData,
    setTableData,
  } = props;
  const articleDate = selectedArticle?.articleInfo?.articleDate || new Date();
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [tagData, setTagData] = useState([]);
  const [tagDataLoading, setTagDataLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const [editableTagData, setEditableTagData] = useState([]);
  const [modifiedRows, setModifiedRows] = useState([]);
  const [checkedRows, setCheckedRows] = useState([]);
  const [manuallyAddedCompanies, setManuallyAddedCompanies] = useState([]);

  const [storedData, setStoredData] = useState({});

  const articleId = !!selectedArticle && selectedArticle?.articleId;

  const fetchTagDetails = async () => {
    try {
      setTagDataLoading(true);

      const response = await axiosInstance.get(
        `/qc2PrintDetails?articleId=${articleId}`
      );
      if (response.data.responseData.statusCode === 1) {
        setTagData(response.data.responseData.data.result || []);
      }
      setTagDataLoading(false);
    } catch (error) {
      console.log(error);
    } finally {
      setTagDataLoading(false);
    }
  };
  useEffect(() => {
    fetchTagDetails();
  }, [articleId]);

  const { fetchAllCompanyData, allCompanyData: companies } = useStore();

  useEffect(() => {
    fetchAllCompanyData("");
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
        (row) => row.companyId === updatedRow.companyId
      )
    ) {
      setManuallyAddedCompanies((prevCompanies) => {
        const updatedCompanies = prevCompanies.map((row) =>
          row.companyId === updatedRow.companyId ? updatedRow : row
        );
        return updatedCompanies;
      });

      setModifiedRows((prevRows) => [...prevRows, updatedRow]);
    }
  };

  const handleHeaderSpaceBlur = (index) => {
    const row = editableTagData[index];

    const manualProminenceValue = parseFloat(row.manualProminence);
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

    const manualProminenceValue = parseFloat(row.manualProminence);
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
    if (!(modifiedRows.length > 0 || !!editedSingleArticle)) {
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

    const requestData = modifiedRows.map((i) => ({
      articleId,
      companyId: i.companyId,
      companyName: i.companyName,
      manualProminence: i.manualProminence,
      space: i.space,
      totalSpace: i.totalSpace,
      reportingTone: String(i.reportingTone),
      reportingSubject: i.reportingSubject,
      subcategory: i.subcategory,
      keyword: i.keyword,
      remarks: i.qc2Remark,
      detailSummary: i.detailSummary,
      updateType: "U",
    }));
    try {
      setSaveLoading(true);
      if (requestData.length > 0) {
        const request_data = {
          data: requestData,
          qcType: "QC2",
        };
        const res = await axiosInstance.post(
          `/updateQc2ArticleFeedTagDetails`,
          request_data
        );

        if (res.data) {
          const latestData = tableData.filter(
            (item) => articleId !== item.articleId
          );
          setTableData(latestData);
          toast.success("Successfully saved changes!");
          fetchTagDetails();
        }
      }
      setSaveLoading(false);
    } catch (error) {
      toast.error(error.message);
      setSaveLoading(false);
    }
  };

  const handleAddCompanies = async () => {
    if (selectedCompanies.length) {
      const filteredData = companies.filter((company) =>
        selectedCompanies.some((item) => item === company.companyId)
      );

      try {
        const requestData = filteredData.map((c) => ({
          articleId: selectedArticle.articleId,
          articleDate: format(articleDate, "yyyy-MM-dd"),
          companyId: c.companyId,
          companyName: c.companyName,
          // manualProminence: null,
          // headerSpace: null,
          // space: null,
          // reportingTone: null,
          // reportingSubject: null,
          // subcategory: null,
          // keyword: null,
          // qc2Remark: null,
          // detailSummary: null,
        }));
        const data = {
          data: requestData,
          qcType: "QC2",
        };
        const response = await axiosInstance.post(`/insertArticleDetail`, data);
        if (response.data.processStatus.statusCode === 1) {
          setSelectedCompanies([]);
          fetchTagDetails();
        }
      } catch (error) {
        toast.error(error.message);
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

  // delete states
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
        toast.success(
          response.data.processStatus.log.result.success[0]?.status
        );
        setCheckedRows([]);
        setOpen(false);
        fetchTagDetails();
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="mt-2 border-gray-400" style={{ width: "100%" }}>
      <Divider sx={{ my: 1 }} />
      <Box display={"flex"} alignItems={"center"} gap={1} flexWrap={"wrap"}>
        <Typography component={"div"}>
          <CustomMultiSelect
            dropdownToggleWidth={250}
            dropdownWidth={250}
            keyId="companyId"
            keyName="companyName"
            options={companies}
            title="Company"
            height={35}
            selectedItems={selectedCompanies}
            setSelectedItems={setSelectedCompanies}
          />
        </Typography>
        <button
          onClick={handleAddCompanies}
          className="px-6 py-1 text-white uppercase rounded-md bg-primary"
          style={{ fontSize: "0.8em" }}
        >
          Add
        </button>
        {!!checkedRows.length && (
          <button
            onClick={handleClickOpen}
            className="px-6 py-1 text-white uppercase bg-red-500 rounded-md"
            style={{ fontSize: "0.8em" }}
          >
            Delete
          </button>
        )}

        <button
          onClick={handleSaveClick}
          className="px-6 py-1 text-white uppercase rounded-md bg-primary"
          style={{ fontSize: "0.8em" }}
        >
          Save
        </button>
      </Box>
      <Box
        display={"flex"}
        alignItems={"center"}
        justifyContent={"space-between"}
        component={"div"}
      >
        <Typography sx={{ fontSize: "0.9em", my: 1 }}>
          ClientName: {selectedClient || "No client selected"}
        </Typography>
      </Box>
      {saveLoading && <LinearIndeterminate />}
      <TableContainer component={Paper} sx={{ maxHeight: 400, mt: 0 }}>
        <Table sx={{ overflow: "scroll" }} aria-label="simple table">
          <TableHead
            sx={{ position: "sticky", top: 0, zIndex: 10, color: BACKGROUND_COLORS.white }}
            className="bg-primary"
          >
            <TableRow sx={{ fontSize: "0.8em" }}>
              <TableCell>CompanyName</TableCell>
              <TableCell size="small">Subject</TableCell>
              <TableCell size="small">HeaderSpace</TableCell>
              <TableCell size="small">Prominence</TableCell>
              <TableCell size="small">Space</TableCell>
              <TableCell size="small">Tone</TableCell>
              <TableCell size="small">Delete</TableCell>
              <TableCell size="small">SubCategory</TableCell>
              <TableCell size="small">Remarks</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tagDataLoading ? (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : (
              editableTagData?.map((row, index) => (
                <TableRow
                  key={row.companyId}
                  sx={{
                    "&:last-child td, &:last-child th": { border: 0 },
                  }}
                >
                  <TableCell sx={{ fontSize: "0.8em" }} size="small">
                    {row.companyName}
                  </TableCell>
                  <TableCell size="small" sx={{ fontSize: "0.9em" }}>
                    <select
                      value={row.reportingSubject}
                      onChange={(e) =>
                        handleChange(index, "reportingSubject", e.target.value)
                      }
                      className="border border-black w-28"
                    >
                      <option value={null}>select</option>
                      {subjects.map((subject) => (
                        <option value={subject.name} key={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell size="small">
                    <input
                      className="border border-black outline-none w-14"
                      value={row.space}
                      type="number"
                      onChange={(e) =>
                        handleChange(index, "space", e.target.value)
                      }
                    />
                  </TableCell>
                  <TableCell size="small">
                    <select
                      value={row.prominence}
                      onChange={(e) => {
                        handleChange(index, "manualProminence", e.target.value);
                      }}
                      className="border border-black w-28"
                    >
                      <option value={null}>select</option>
                      {prominences.map((item, index) => (
                        <option
                          value={item.value}
                          key={item.prominence + String(index)}
                        >
                          {item.prominence}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell size="small">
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
                      <input
                        type="number"
                        value={row.totalSpace}
                        onChange={(e) =>
                          handleChange(index, "totalSpace", e.target.value)
                        }
                        disabled
                        className="border border-black outline-none w-14"
                      />
                    </Box>
                  </TableCell>
                  <TableCell size="small">
                    <select
                      value={row.reportingTone}
                      onChange={(e) =>
                        handleChange(index, "reportingTone", e.target.value)
                      }
                      className="border border-black w-28"
                    >
                      <option value={null}>select</option>
                      {reportingTones.map((tone) => (
                        <option value={tone.value} key={tone.value}>
                          {tone.tonality}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell size="small">
                    <Checkbox
                      checked={checkedRows.some(
                        (checkedRow) => checkedRow.companyId === row.companyId
                      )}
                      onChange={() => handleCheckboxChange(row)}
                    />
                  </TableCell>
                  <TableCell size="small">
                    <select
                      value={row.subcategory}
                      onChange={(e) =>
                        handleChange(index, "subcategory", e.target.value)
                      }
                      className="border border-black w-28"
                    >
                      <option value={null}>select</option>
                      {categories.map((cate) => (
                        <option value={cate.name} key={cate.id}>
                          {cate.name}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell size="small">
                    <input
                      type="text"
                      className="border border-black outline-none w-14"
                      value={row.qc2Remark}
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
      </TableContainer>
      <div>
        <DeleteConfirmationDialog
          open={open}
          onClose={handleClose}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

SecondSection.propTypes = {
  selectedClient: PropTypes.string.isRequired,
  selectedArticle: PropTypes.array.isRequired,
  editedSingleArticle: PropTypes.array.isRequired,
  tableData: PropTypes.array.isRequired,
  setTableData: PropTypes.func.isRequired,
};
export default SecondSection;
