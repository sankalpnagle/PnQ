import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Button,
  Divider,
  CircularProgress,
} from "@mui/material";
import { useEffect, useState } from "react";

import toast from "react-hot-toast";
import axiosInstance from "../../../axiosConfig";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";

const MapExtraModal = ({
  open,
  handleClose,
  clientId,
  articleId,
  articleType,
  fetchTagDetails,
  tableData,
}) => {
  const [data, setData] = useState([]);
  const [dbData, setDbData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiSelectionModal, setAiSelectionModal] = useState([]);
  const [aiSelectedRows, setAiSelectedRows] = useState([]);
  const [dbSelectionModal, setDbSelectionModal] = useState([]);
  const [dbSelectedRows, setDbSelectedRows] = useState([]);

  // * ai company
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
          const respData = response.data.responseData.data.result;
          setData(respData);
        }
      } catch (error) {
        console.log(error.message);
      } finally {
        setLoading(false);
      }
    };
    const getDatabaseCompanyForArticleOrSocialFeed = async () => {
      try {
        setLoading(true);
        const params = {
          clientId,
          articleId,
          articleType,
        };
        const response = await axiosInstance.get(`/qc3CompanyList`, {
          params,
        });
        if (response.data.responseData.statusCode === 1) {
          setDbData(response.data.responseData.data.result);
        }
      } catch (error) {
        console.log(error.message);
      } finally {
        setLoading(false);
      }
    };
    if (open) {
      getDataForArticleOrSocialFeed();
      getDatabaseCompanyForArticleOrSocialFeed();
    }
  }, [articleId, articleType, open, clientId]);

  const [insertLoading, setInsertLoading] = useState(false);

  const handleInsert = async () => {
    try {
      setInsertLoading(true);
      const uniqueDbSelectedRows = dbSelectedRows.filter((row) => {
        return !tableData.some(
          (tableRow) =>
            tableRow.companyId === row.companyId &&
            tableRow.articleType === articleType
        );
      });

      const duplicatesRemoved =
        dbSelectedRows.length - uniqueDbSelectedRows.length;

      if (duplicatesRemoved > 0) {
        toast.error(`${duplicatesRemoved} duplicate records removed.`);
      }

      if (uniqueDbSelectedRows.length === 0) {
        toast.info("No new records to insert after removing duplicates.");
        return;
      }
      const aiRow = aiSelectedRows[0];
      const dataForOnline = dbSelectedRows.map((item) => ({
        updateType: "I",
        socialFeedId: articleId,
        companyId: item.companyId,
        companyName: item.companyName,
        keyword: aiRow.keyword,
        reportingTone: aiRow.reportingTone,
        reportingSubject: aiRow.reportingSubject,
        // subCategory: aiRow.subcategory,
        prominence: aiRow.prominence,
        // summary: aiRow.detail_summary,
        // qc2Remark: aiRow.remarks,
        qc3_status: "Z",
      }));

      const preparedOnlineData = { data: dataForOnline, qcType: "QC3" };
      const dataForPrint = dbSelectedRows.map((item) => ({
        articleId: articleId,
        companyId: item.companyId,
        companyName: item.companyName,
        manualProminence: aiRow.prominence,
        space: aiRow.space,
        // space: aiRow.space,
        reportingTone: aiRow.reportingTone,
        reportingSubject: aiRow.reportingSubject,
        // subcategory: aiRow.subcategory,
        keyword: aiRow.keyword,
        // qc2Remark: aiRow.qc2_remark,
        // detailSummary: aiRow.detail_summary,
        qc3Status: "Z",
      }));
      const requestData =
        articleType === "online"
          ? preparedOnlineData
          : { data: dataForPrint, qcType: "QC3" };

      const endpoint =
        articleType === "online"
          ? "/updateQc2SocialFeedTagDetails"
          : "/insertArticleDetails";
      const response = await axiosInstance.post(endpoint, requestData);

      if (response.data.result.success.length) {
        toast.info(`records inserted successfully.`);
        fetchTagDetails();
        setAiSelectionModal([]);
        setDbSelectionModal([]);
        setAiSelectedRows([]);
        setDbSelectedRows([]);
      } else {
        toast.info(
          `${response.data.result.errors.length}  records not inserted.`
        );
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setInsertLoading(false);
    }
  };

  const aiRows = data.map((item, index) => ({
    id: index + 1,
    companyId: item.companyId,
    companyName: item.companyName,
    keyword: item.keyword,
    reportingTone: item.sentiment,
    prominence: item.prominence,
    reportingSubject: item.reportingSubject,
    qc3Status: item.qc3Status,
  }));

  const dbRows = dbData.map((item, index) => ({
    id: index,
    companyId: item.companyId,
    companyName: item.companyName,
  }));

  const aiColumns = [
    {
      field: "companyName",
      title: "Company Name",
      width: 200,
    },
  ];

  const getSelectedRows = (selection, rows) => {
    return rows.filter((row) => selection.includes(row.id));
  };

  return (
    <BaseSlideModal open={open} onClose={handleClose} height="80vh">
      <Typography id="modal-title" variant="h6" component="h2" fontSize={"1em"}>
        Map Extra
      </Typography>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box style={{ height: 400, width: "100%" }}>
          <BaseDataGrid
            rows={aiRows}
            columns={aiColumns}
            checkboxSelection
            loading={loading}
            slots={{ toolbar: BaseToolbar }}
            slotProps={{
              toolbar: { title: "AI Company" },
            }}
            rowSelectionModel={aiSelectionModal}
            onRowSelectionModelChange={(selection) => {
              if (selection.length > 1) {
                const selectionSet = new Set(aiSelectionModal);
                const result = selection.filter((s) => !selectionSet.has(s));
                setAiSelectionModal(result);
                setAiSelectedRows(getSelectedRows(result, aiRows));
              } else {
                setAiSelectionModal(selection);
                setAiSelectedRows(getSelectedRows(selection, aiRows));
              }
            }}
            density="compact"
          />
        </Box>

        <Box style={{ height: 400, width: "100%" }}>
          <BaseDataGrid
            rows={dbRows}
            columns={aiColumns}
            checkboxSelection
            loading={loading}
            slots={{ toolbar: BaseToolbar }}
            slotProps={{
              toolbar: { title: "DB Company" },
            }}
            rowSelectionModel={dbSelectionModal}
            onRowSelectionModelChange={(selection) => {
              setDbSelectionModal(selection);
              const selectedRows = getSelectedRows(selection, dbRows);
              setDbSelectedRows(selectedRows);
            }}
            density="compact"
          />
        </Box>
      </Box>
      <Divider sx={{ my: 1 }} />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 1,
        }}
      >
        <Button
          onClick={handleClose}
          variant="outlined"
          color="primary"
          size="small"
        >
          Close
        </Button>
        <Button
          variant={insertLoading ? "outlined" : "contained"}
          color="primary"
          size="small"
          onClick={handleInsert}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          {insertLoading && <CircularProgress size={"1em"} />} Insert
        </Button>
      </Box>
    </BaseSlideModal>
  );
};

MapExtraModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  clientId: PropTypes.string.isRequired,
  articleId: PropTypes.number.isRequired,
  articleType: PropTypes.string.isRequired,
  fetchTagDetails: PropTypes.func.isRequired,
  tableData: PropTypes.array.isRequired,
};

export default MapExtraModal;
