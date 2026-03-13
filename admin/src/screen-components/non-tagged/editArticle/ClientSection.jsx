import { useEffect, useState } from "react";
import {
  Card,
  Tooltip,
  CircularProgress,
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import toast from "react-hot-toast";
import CloseIcon from "@mui/icons-material/Close";
import PropTypes from "prop-types";

import Button from "../../../components/custom/Button";
import axiosInstance from "../../../../axiosConfig";
import DeleteConfirmationDialog from "../../../@core/DeleteConfirmationDialog";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import { format } from "date-fns";
import useDropdowns from "../../../hooks/useDropdowns";
import useStore from "../../../store/store";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const ClientSection = ({
  selectedArticle,
  tableData,
  setTableData,
  // fetchData,
}) => {
  const date = selectedArticle?.feedDate || new Date();
  const feedDate = format(date, "yyyy-MM-dd HH:mm:ss");
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [tableDataList, setTableDataList] = useState([]);
  const [editableTagData, setEditableTagData] = useState([]);
  const [modifiedRows, setModifiedRows] = useState([]);
  const [tableDataLoading, setTableDataLoading] = useState(false);
  const socialFeedId = selectedArticle?.socialFeedId;
  const [open, setOpen] = useState(false);

  // * first load
  useEffect(() => {
    setTableDataList([]);
    setEditableTagData([]);
    setModifiedRows([]);
  }, []);

  const handleClose = () => {
    setOpen(false);
  };

  // * data hooks

  const { fetchAllCompanyData, allCompanyData: companies } = useStore();

  useEffect(() => {
    fetchAllCompanyData();
  }, [fetchAllCompanyData]);

  const {
    tonesArray: reportingTones,
    subjectArray: subjects,
    prominenceArray: prominences,
  } = useDropdowns();

  useEffect(() => {
    if (tableDataList.length > 0) {
      setEditableTagData(tableDataList);
    }
  }, [tableDataList]);

  const fetchDetail = async () => {
    try {
      setTableDataLoading(true);

      const response = await axiosInstance.get(
        `/qc2OnlineDetails?socialFeedId=${socialFeedId}`
      );

      if (response.data.responseData.statusCode === 1) {
        setTableDataLoading(false);
        setEditableTagData(response.data.responseData.data);
      }
    } catch (error) {
      setTableDataList([]);
      setTableDataLoading(false);
      console.error("Error fetching data:", error.message);
    }
  };

  useEffect(() => {
    if (socialFeedId) {
      fetchDetail();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socialFeedId]);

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

    setModifiedRows((prevRows) => {
      const existingIndex = prevRows.findIndex(
        (row) => row.companyId === updatedRow.companyId
      );
      if (existingIndex >= 0) {
        const newRows = [...prevRows];
        newRows[existingIndex] = {
          ...newRows[existingIndex],
          [key]: value,
        };
        return newRows;
      } else {
        return [...prevRows, updatedRow];
      }
    });
  };

  const handleAddCompanies = async () => {
    if (selectedCompanies.length > 0) {
      const filteredData = companies.filter((company) =>
        selectedCompanies.some((item) => item === company.companyId)
      );

      try {
        const data = filteredData.map((company) => ({
          socialFeedId,
          feedDate,
          companyId: company.companyId,
          companyName: company.companyName,
          prominence: null,
          reportingTone: null,
          reportingSubject: null,
          subcategory: null,
          keyword: null,
          remarks: null,
          detailSummary: null,
          updateType: "I",
        }));
        const requestData = {
          data,
          qcType: "QC2",
        };

        const response = await axiosInstance.post(
          `/updateQc2SocialFeedTagDetails`,
          requestData
        );

        if (response.data.processStatus.statusCode === 1) {
          toast.success(
            response.data.processStatus.log.result.success[0]?.status
          );
          setSelectedCompanies([]);
          fetchDetail();
        } else {
          toast.error("Something went wrong");
        }
      } catch (error) {
        toast.error(error.message);
      }
    } else {
      toast.error("No company Selected");
    }
  };

  const [selectedRowForDelete, setSelectedRowForDelete] = useState(null);
  const handleDeleteClick = (rowData) => {
    setSelectedRowForDelete(rowData);
    setOpen(true);
  };

  const handleDelete = async () => {
    try {
      const requestData = [
        {
          updateType: "D",
          socialFeedId,
          companyId: selectedRowForDelete.companyId,
        },
      ];
      const data = { data: requestData, qcType: "QC2" };
      const response = await axiosInstance.post(
        `/updateQc2SocialFeedTagDetails`,
        data
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(
          response.data.processStatus.log.result.success[0]?.status
        );
        setOpen(false);
        fetchDetail();
        setSelectedRowForDelete(null);
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  // * loading state for save
  const [saveLoading, setSaveLoading] = useState(false);

  const handleSave = async () => {
    if (!modifiedRows.length) {
      return toast.error("No data");
    }

    const invalidRows = modifiedRows.filter((row) =>
      [
        "reportingTone",
        "prominence",
        "reportingSubject",
        // "header_space",
      ].some((field) => row[field] === null || row[field] === "Unknown")
    );
    if (invalidRows.length > 0) {
      toast.error(
        "Some rows have null values in tone, prominence, or subject."
      );
      return;
    }
    try {
      setSaveLoading(true);
      const requestData = modifiedRows.map((obj) => ({
        socialFeedId,
        companyId: obj.companyId,
        companyName: obj.companyName,
        prominence: obj.prominence,
        reportingTone: obj.reportingTone,
        reportingSubject: obj.reportingSubject,
        subcategory: obj.subcategory,
        keyword: obj.keyword,
        remarks: obj.qc2Remark,
        detailSummary: obj.detailSummary,
        updateType: obj.updateType,
      }));

      const dataToSend = { data: requestData, qcType: "QC2" };
      const response = await axiosInstance.post(
        `/updateQc2SocialFeedTagDetails`,
        dataToSend
      );
      if (response.data.processStatus.statusCode === 1) {
        const latestRows = tableData.filter(
          (item) => selectedArticle.socialFeedId !== item.socialFeedId
        );
        fetchDetail();
        setTableData(latestRows);
        toast.success(
          response.data.processStatus.log.result.success[0]?.status
        );
        setModifiedRows([]);
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <>
      <Box display="flex" alignItems="center" my={1} gap={1}>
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

        <Button btnText="Add" onClick={handleAddCompanies} />
        <Button
          btnText={saveLoading ? "saving" : "save"}
          onClick={handleSave}
          isLoading={saveLoading}
        />
      </Box>
      <Card>
        <Table sx={{ width: "100%" }}>
          <TableHead>
            <TableRow
              sx={{
                fontSize: "0.9em",
                backgroundColor: "primary.main",
                color: BACKGROUND_COLORS.white,
              }}
            >
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Action
              </TableCell>
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Company
              </TableCell>
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Subject
              </TableCell>
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Prominence
              </TableCell>
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Tone
              </TableCell>
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Summary
              </TableCell>
              <TableCell sx={{ textAlign: "left", color: BACKGROUND_COLORS.white }}>
                Remarks
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody sx={{ fontSize: "0.9em" }}>
            {tableDataLoading ? (
              <Box width={200}>
                <CircularProgress />
              </Box>
            ) : (
              editableTagData.map((item, index) => (
                <TableRow
                  key={index}
                  sx={{
                    border: "1px solid",
                    borderColor: "grey.300",
                  }}
                  className={`qc3-${item.qc3Status}`} // keeping this since you probably need the dynamic class
                >
                  <TableCell
                    sx={{ color: "error.main", cursor: "pointer" }}
                    onClick={() => handleDeleteClick(item)}
                  >
                    <CloseIcon />
                  </TableCell>

                  <TableCell sx={{ px: 2, fontSize: "0.9em" }}>
                    {item.companyName}
                  </TableCell>

                  <TableCell>
                    <select
                      value={item.reportingSubject}
                      onChange={(e) =>
                        handleChange(index, "reportingSubject", e.target.value)
                      }
                      style={{
                        padding: "0.25rem 0.5rem",
                        border: "1px solid black",
                        width: "7rem",
                      }}
                    >
                      <option value={null}>select</option>
                      {subjects.map((subject) => (
                        <option value={subject.id} key={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </TableCell>

                  <TableCell sx={{ px: 2 }}>
                    <select
                      value={item.prominence}
                      onChange={(e) =>
                        handleChange(index, "prominence", e.target.value)
                      }
                      style={{
                        border: "1px solid black",
                        width: "7rem",
                      }}
                    >
                      <option value={null}>select</option>
                      {prominences.map((item) => (
                        <option value={item.value} key={item.prominence}>
                          {item.prominence}
                        </option>
                      ))}
                    </select>
                  </TableCell>

                  <TableCell sx={{ px: 2 }}>
                    <select
                      value={item.reportingTone}
                      onChange={(e) =>
                        handleChange(index, "reportingTone", e.target.value)
                      }
                      style={{
                        border: "1px solid black",
                        width: "7rem",
                      }}
                    >
                      <option value={null}>select</option>
                      {reportingTones.map((tone) => (
                        <option value={tone.value} key={tone.tonality}>
                          {tone.tonality}
                        </option>
                      ))}
                    </select>
                  </TableCell>

                  <Tooltip title={item.detailSummary}>
                    <TableCell
                      sx={{
                        px: 2,
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        WebkitLineClamp: 2,
                      }}
                    >
                      {item.detailSummary}
                    </TableCell>
                  </Tooltip>

                  <TableCell sx={{ px: 2 }}>
                    <input
                      type="text"
                      style={{
                        border: "1px solid black",
                        outline: "none",
                        width: "3.5rem",
                      }}
                      value={item.remarks}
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

        <DeleteConfirmationDialog
          open={open}
          onClose={handleClose}
          onDelete={handleDelete}
        />
      </Card>
    </>
  );
};

ClientSection.propTypes = {
  selectedArticle: PropTypes.shape({
    socialFeedId: PropTypes.number.isRequired,
    feedDate: PropTypes.string,
  }).isRequired,
  userToken: PropTypes.string.isRequired,
  tableData: PropTypes.arrayOf(
    PropTypes.shape({
      socialFeedId: PropTypes.number.isRequired,
      // Add other relevant fields here
    })
  ).isRequired,
  setTableData: PropTypes.func.isRequired,
  socialFeedId: PropTypes.number,
  fetchData: PropTypes.func,
};

export default ClientSection;
