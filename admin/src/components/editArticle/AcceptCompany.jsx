import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Button,
  Divider,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import CloseIcon from "@mui/icons-material/Close";
import axiosInstance from "../../../axiosConfig";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";

const AcceptCompany = ({
  open,
  handleClose,
  selectedRow,
  articleType,
  setModifiedRows,
  setMainTableData,
  // setFetchTagDataAfterChange,
  articleId,
}) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [rowSelectionModel, setRowSelectionModel] = useState([]);
  const [insertLoading, setInsertLoading] = useState(false);
  const accessKey = articleType === "print" ? "articleId" : "socialFeedId";

  const selectedItem = selectedRows[0];

  useEffect(() => {
    const getDataForArticleOrSocialFeed = async () => {
      try {
        setLoading(true);
        const params = {
          articleId,
          articleType,
        };
        const response = await axiosInstance.get(`/qc3CompaniesForArticle`, {
          params,
        });
        if (response.data.responseData.statusCode === 1) {
          const apiData = response.data.responseData.data.result.map(
            (item, index) => ({
              ...item,
              id: index,
              isSelected: false,
            })
          );

          setRows(apiData);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    if (open) {
      getDataForArticleOrSocialFeed();
    }
  }, [selectedRow, articleType, open, articleId]);

  const handleSaveRecord = () => {
    if (!selectedItem || !selectedRow) {
      toast.error("Please select a row.");
      return;
    }
    setInsertLoading(true);

    const data = {
      [accessKey]: selectedRow[accessKey],
      companyId: selectedRow.companyId,
      companyName: selectedRow.companyName,
      keyword: selectedItem.keyword,
      prominence: selectedItem.prominence,
      reportingSubject: selectedItem.reportingSubject,
      reportingTone: selectedItem.sentiment,
      qc3Status: "Z",
      updateType: "U",
    };
    if (screen == "print") {
      data.headerSpace = selectedRow?.headerSpace;
    }

    setModifiedRows((prevModifiedRows) => {
      const existingRecordIndex = prevModifiedRows.findIndex(
        (row) =>
          row[accessKey] === selectedRow[accessKey] &&
          row.companyId === selectedRow.companyId
      );

      if (existingRecordIndex !== -1) {
        const updatedModifiedRows = [...prevModifiedRows];
        updatedModifiedRows[existingRecordIndex] = {
          ...updatedModifiedRows[existingRecordIndex],
          ...data,
        };
        return updatedModifiedRows;
      } else {
        return [...prevModifiedRows, data];
      }
    });

    setMainTableData((prevMainTableData) => {
      const existingMainTableIndex = prevMainTableData.findIndex(
        (row) =>
          row[accessKey] === selectedRow[accessKey] &&
          row.companyId === selectedRow.companyId
      );

      if (existingMainTableIndex !== -1) {
        const updatedMainTableData = [...prevMainTableData];
        updatedMainTableData[existingMainTableIndex] = {
          ...updatedMainTableData[existingMainTableIndex],
          ...data,
        };
        return updatedMainTableData;
      } else {
        return [...prevMainTableData, data];
      }
    });

    handleClose();
    setSelectedRows([]);
    setRowSelectionModel([]);
    setInsertLoading(false);
  };

  const columns = [
    {
      field: "companyName",
      headerName: "Company Name",
      width: 250,
      renderCell: (params) => (
        <span style={{ fontSize: "0.9em" }}>{params.value}</span>
      ),
    },
  ];

  const handleRowSelectionChange = (newSelection) => {
    setRowSelectionModel(newSelection);
    const selectedData = newSelection.map((id) =>
      rows.find((row) => row.id === id)
    );
    setSelectedRows(selectedData);
  };

  return (
    <BaseSlideModal open={open} onClose={handleClose} height="80vh">
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          id="modal-title"
          variant="h6"
          component="h2"
          fontSize={"1em"}
        >
          Company Data
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      {!!selectedRows.length && (
        <Button
          size="small"
          variant="outlined"
          onClick={handleSaveRecord}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          {insertLoading && <CircularProgress size={"1em"} />}
          Update
        </Button>
      )}
      <Divider sx={{ my: 1 }} />
      <Box style={{ height: 400, width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          slots={{ toolbar: BaseToolbar }}
          density="compact"
          checkboxSelection
          rowSelectionModel={rowSelectionModel}
          onRowSelectionModelChange={handleRowSelectionChange}
        />
      </Box>
    </BaseSlideModal>
  );
};

AcceptCompany.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  articleType: PropTypes.string.isRequired,
  selectedRow: PropTypes.object,
  setModifiedRows: PropTypes.func,
  setMainTableData: PropTypes.func,
  articleId: PropTypes.number,
};

export default AcceptCompany;
