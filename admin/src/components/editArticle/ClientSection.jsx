import { useEffect, useState } from "react";
import { Box, Button, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import toast from "react-hot-toast";
// import Button from "../custom/Button";
import PropTypes from "prop-types";
import CustomMultiSelect from "../../@core/CustomMultiSelect";

import AcceptCompany from "./AcceptCompany";
import MapExtraModal from "./MapExtraModal";
import axiosInstance from "../../../axiosConfig";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import useStore from "../../store/store";
import useDropdowns from "../../hooks/useDropdowns";
import { format } from "date-fns";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import DetailTable from "./DetailsTable";

const ClientSection = ({ selectedArticle, selectedClient }) => {
  const date = selectedArticle?.feedDate || new Date();
  const feedDate = format(date, "yyyy-MM-dd HH:mm:ss");

  const [selectedCompany, setSelectedCompany] = useState("");
  const [tableDataList, setTableDataList] = useState([]);
  const [tableDataLoading, setTableDataLoading] = useState(false);
  const [editableTagData, setEditableTagData] = useState([]);

  const [modifiedRows, setModifiedRows] = useState([]);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [openAcceptCompany, setOpenAcceptCompany] = useState(false);
  const [selectedRowForAccept, setSelectedRowForAccept] = useState(null);
  const [openMapExtra, setOpenMapExtra] = useState(false);

  const [open, setOpen] = useState(false);
  const [fullTableView, setFullTableView] = useState(false);

  const fetchData = async () => {
    try {
      setTableDataLoading(true);
      const params = {
        socialFeedId: selectedArticle.socialFeedId,
        clientId: selectedClient,
      };
      const response = await axiosInstance.get(`/qc2OnlineDetails`, {
        params,
      });
      if (response.data.responseData.statusCode === 1) {
        const order = ["Y", "Z", "P", "Q", "R", "N", "E"];
        let apiData = response.data.responseData.data || [];
        const sortedData = apiData.sort((a, b) => {
          const statusA = a.qc3Status;
          const statusB = b.qc3Status;

          const indexA = order.indexOf(statusA);
          const indexB = order.indexOf(statusB);

          if (indexA === -1) return 1;
          if (indexB === -1) return -1;

          return indexA - indexB;
        });
        setTableDataList(sortedData);
        setTableDataLoading(false);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  useEffect(() => {
    if (selectedArticle) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedArticle]);

  // * data hooks

  const { fetchCompanyData, companyData: companies } = useStore();

  useEffect(() => {
    fetchCompanyData(selectedClient);
  }, [fetchCompanyData, selectedClient]);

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
        (row) =>
          row.companyId === updatedRow.companyId &&
          row.socialFeedId === row.socialFeedId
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

  // *
  const [addCompanyLoading, setAddCompanyLoading] = useState(false);
  const handleAddCompanies = async () => {
    const rowData = editableTagData.length > 0 && editableTagData[0];

    if (selectedCompany) {
      try {
        setAddCompanyLoading(true);
        const existingCompanyIds = editableTagData.map(
          (item) => item.companyId
        );
        const uniqueCompanies = selectedCompanies.filter(
          (item) => !existingCompanyIds.includes(item.value)
        );
        const duplicates = selectedCompanies.length - uniqueCompanies.length;
        if (duplicates > 0) {
          toast.error(`${duplicates} duplicate record(s) removed`);
        }

        if (uniqueCompanies.length === 0) {
          toast("No new companies to add");
          return;
        }
        const requestData = uniqueCompanies.map((item) => ({
          updateType: "I",
          socialFeedId: selectedArticle.socialFeedId,
          feedDate,
          companyId: item.value,
          companyName: item.label,
          // keyword: rowData.keyword,
          // reportingTone: String(rowData.reportingTone),
          // reportingSubject: rowData.reportingSubject,
          // subCategory: rowData.subcategory,
          // prominence: String(rowData.prominence),
          // summary: rowData.detailSummary,
          qc2Remark: rowData.remarks,
        }));

        const data = { data: requestData, qcType: "QC2" };
        const response = await axiosInstance.post(
          `/updateQc2SocialFeedTagDetails`,
          data
        );

        if (response.data.processStatus.statusCode === 1) {
          toast.success(
            response.data.processStatus.log.result.success[0]?.status
          );
          setSelectedCompanies([]);
          setSelectedCompany([]);
          fetchData();
        } else {
          toast.error("Something went wrong");
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setAddCompanyLoading(false);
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
          socialFeedId: selectedArticle.socialFeedId,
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
        fetchData();
        setSelectedRowForDelete(null);
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  // * loading state
  const [saveLoading, setSaveLoading] = useState(false);
  const handleSave = async () => {
    if (modifiedRows.length < 0) {
      return toast.error("No data");
    }
    const invalidRows = modifiedRows.filter((row) =>
      ["reportingTone", "prominence", "reportingSubject"].some(
        (field) => row[field] === null || row[field] === "Unknown"
      )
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
        socialFeedId: selectedArticle?.socialFeedId,
        companyId: obj.companyId,
        companyName: obj.companyName,
        prominence: String(obj.prominence),
        reportingTone: String(obj.reportingTone),
        reportingSubject: obj.reportingSubject,
        subcategory: obj.subcategory,
        keyword: obj.keyword,
        remarks: obj.remarks,
        detailSummary: obj.detailSummary,
        updateType: obj.updateType || "U",
      }));

      const data = { data: requestData, qcType: "QC2" };
      const response = await axiosInstance.post(
        `/updateQc2SocialFeedTagDetails`,
        data
      );

      if (response.data.processStatus.statusCode === 1) {
        toast.success(
          response.data.processStatus.log.result.success[0]?.status
        );
        setModifiedRows([]);
        fetchData();
      } else {
        toast.error("No record updated.");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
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

  const [loadingRowId, setLoadingRowId] = useState(null);
  const handleAccept = async (row) => {
    setLoadingRowId(row.companyId);
    try {
      const requestData = [
        {
          updateType: row.qc3Status === "N" ? "U" : "I",
          socialFeedId: selectedArticle.socialFeedId,
          companyId: row.companyId,
          companyName: row.companyName,
          keyword: row.keyword,
          reportingTone: String(row.reportingTone),
          reportingSubject: row.reportingSubject,
          subCategory: row.subcategory,
          prominence: String(row.prominence),
          summary: row.detailSummary,
          remarks: row.remarks,
        },
      ];
      const endpoint =
        row.qc3Status === "N"
          ? "/updateQc2SocialFeedTagDetails"
          : "/updateSocialFeedTagDetails";
      const data = { data: requestData };
      if (row.qc3Status === "N") {
        data.qcType = "QC2";
      } else {
        data.qcType = "QC3";
      }
      const response = await axiosInstance.post(endpoint, data);
      if (response.data.processStatus.statusCode === 1) {
        if (row.qc3Status === "N") {
          toast.success(
            response.data.processStatus.log.result.success[0]?.status
          );
          fetchData();
        }
      } else {
        toast.error(response.data.processStatus.log.result.errors[0]?.status);
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoadingRowId(null);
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

  const cellHeaders = [
    "Action",
    "Company",
    "Accept",
    "Company Accept",
    "Subject",
    "Prominence",
    "Tone",
    "Summary",
    "Remarks",
  ];

  const DetailTableReusable = () => (
    <DetailTable
      cellHeaders={cellHeaders}
      editableTagData={editableTagData}
      subjects={subjects}
      prominences={prominences}
      reportingTones={reportingTones}
      handleDeleteClick={handleDeleteClick}
      handleAccept={handleAccept}
      handleOpenAccept={handleOpenAccept}
      handleChange={handleChange}
      loadingRowId={loadingRowId}
    />
  );

  return (
    <>
      <Box display="flex" alignItems="center" my={1} gap={1}>
        <div>
          <CustomMultiSelect
            dropdownToggleWidth={300}
            dropdownWidth={300}
            keyId="companyId"
            keyName="companyName"
            options={companies || []}
            selectedItems={selectedCompany}
            setSelectedItems={setSelectedCompany}
            title="Company"
            height={30}
          />
        </div>
        <Button size="small" variant="outlined" onClick={handleAddCompanies}>
          {" "}
          Add{" "}
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={handleSave}
          disabled={saveLoading}
        >
          Save
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => setOpenMapExtra((prev) => !prev)}
        >
          Map Extra
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => setFullTableView(true)}
        >
          Full Table View
        </Button>
      </Box>
      {(addCompanyLoading || saveLoading || tableDataLoading) && (
        <LinearIndeterminate />
      )}
      <BaseSlideModal
        open={fullTableView}
        onClose={() => setFullTableView(false)}
        size="xl"
      >
        <Typography textAlign={"end"}>
          <IconButton onClick={() => setFullTableView(false)}>
            <CloseIcon />
          </IconButton>
        </Typography>
        <DetailTableReusable />
      </BaseSlideModal>
      <DetailTableReusable />
      <AcceptCompany
        open={openAcceptCompany}
        handleClose={handleCloseAccept}
        articleType="online"
        selectedRow={selectedRowForAccept}
        setModifiedRows={setModifiedRows}
        setMainTableData={setEditableTagData}
        // setFetchTagDataAfterChange={setFetchTagDataAfterChange}
        articleId={selectedArticle.socialFeedId}
      />
      <MapExtraModal
        open={openMapExtra}
        handleClose={() => setOpenMapExtra(false)}
        clientId={selectedClient}
        articleId={selectedArticle?.socialFeedId}
        articleType={"online"}
        fetchTagDetails={fetchData}
        tableData={editableTagData}
      />

      <DeleteConfirmationDialog
        open={open}
        onClose={() => setOpen(false)}
        onDelete={handleDelete}
      />
    </>
  );
};

ClientSection.propTypes = {
  selectedArticle: PropTypes.object,
  selectedClient: PropTypes.string,
};

export default ClientSection;
