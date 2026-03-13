import { Box, Button, CircularProgress } from "@mui/material";
import PropTypes from "prop-types";
import { useState } from "react";
import toast from "react-hot-toast";
import { Add, Check, Task, TurnSlightRight, Upload } from "@mui/icons-material";
import {
  bypassScrapping,
  checkRecord,
  processBulkUpload,
} from "../../../api/manualUpload/bulkUpload";
import { formatMediaDate } from "../../../utils/formatMediaDate";

const UploadControl = ({
  onParse,
  onAdd,
  selectedRows,
  setSelectedRows,
  setSelectionModal,
  gridData,
  setGridData,
  buttonPermission,
}) => {
  const [checkLoading, setCheckLoading] = useState(false);
  const [processLoading, setProcessLoading] = useState(false);
  const [bypassScrapLoading, setBypassScrapLoading] = useState(false);

  const handleCheckRecord = async () => {
    if (selectedRows.length === 0) {
      toast.error("No Articles found.");
      return;
    }

    setCheckLoading(true);
    try {
      const requests = selectedRows.map((row) => {
        const { Link, Date: dateStr, CompanyID } = row;

        return checkRecord(Link, formatMediaDate(dateStr, "print"), CompanyID);
      });

      const responses = await Promise.all(requests);

      const responseData = responses.map((i) => i.data.responseData.data);

      const failedRecords = responseData.filter(
        (item) => item.articleExist?.status?.statusCode === -1
      );

      const responseMap = responseData.map((item) => {
        const socialFeedId =
          item.articleExist?.status?.statusCode === -1 ? "" : item.socialFeedId;
        const message =
          item.articleExist?.status?.statusCode === -1
            ? item.articleExist?.status?.message
            : item.message || "";
        const link = item.link;
        const statusFlag =
          item.articleExist?.status?.statusCode === -1
            ? ""
            : item.processStatusCode || "";
        const otherCompanies =
          item.articleExist?.status?.statusCode === -1
            ? []
            : item.otherCompanies || [];
        const newCompanies =
          item.articleExist?.status?.statusCode === -1
            ? []
            : item.newCompanies || [];

        return {
          link,
          socialFeedId,
          message,
          statusFlag,
          otherCompanies,
          newCompanies,
        };
      });

      const finalUpdatedGridData = gridData.map((row) => {
        const responseEntry = responseMap.find(
          (entry) => entry.link === row.Link
        );

        const status = responseEntry ? responseEntry.message : row?.status;
        const statusFlag =
          (responseEntry && responseEntry.statusFlag) || row.statusFlag;
        const otherCompanies =
          (responseEntry && responseEntry.otherCompanies) || row.otherCompanies;
        const newCompanies =
          (responseEntry && responseEntry.newCompanies) || row.newCompanies;

        const socialFeedId = responseEntry
          ? responseEntry.socialFeedId
          : row.socialFeedId;

        return {
          ...row,
          status,
          statusFlag,
          otherCompanies,
          newCompanies,
          ...(socialFeedId && { SocialFeedId: socialFeedId }),
        };
      });

      await setGridData(finalUpdatedGridData);
      setSelectedRows([]);
      setSelectionModal([]);
      if (failedRecords.length) {
        toast.error(`${failedRecords[0]?.articleExist?.status?.message}`);
      }
    } catch (error) {
      toast.error("Error checking records:", error.message);
    } finally {
      setCheckLoading(false);
    }
  };

  const handleProcess = async () => {
    try {
      setProcessLoading(true);

      const validRowsForProcess = selectedRows.filter(
        (i) => i.statusFlag === "NU"
      );

      if (!validRowsForProcess.length) {
        toast.error("No rows found for process.");
        return;
      }

      const requests = validRowsForProcess.map((row) => {
        const { Link, Date: dateStr, CompanyID } = row;

        return processBulkUpload(Link, dateStr, CompanyID);
      });
      const responses = await Promise.all(requests);
      const processResponseData = responses.map((i) => i.data.processStatus);

      const failedRecords = processResponseData.filter(
        (item) => item.statusCode === -1
      );

      let updatedGridData = gridData.map((row) => {
        const matchedProcessData = processResponseData.find(
          (item) => item.message.link === row.Link
        );

        if (matchedProcessData) {
          return {
            ...row,
            status: matchedProcessData.message.message,
            SocialFeedId: matchedProcessData.message.socialFeedId,
            statusFlag: matchedProcessData.message.processStatusCode,
          };
        }

        return row;
      });

      await setGridData(updatedGridData);
      if (failedRecords.length) {
        toast.error(`${failedRecords.length} record are getting error.`);
      }
      if (processResponseData.length) {
        toast.success("Success", { autoClose: 5000 });
        setSelectedRows([]);
        setSelectionModal([]);
      }
    } catch (error) {
      toast.error("Error Processing records:", error);
    } finally {
      setProcessLoading(false);
    }
  };

  const handleBypassScrapping = async () => {
    try {
      setBypassScrapLoading(true);

      const validRowsForBypass =
        selectedRows.filter((item) => item.statusFlag === "SE") || [];
      if (!validRowsForBypass.length) {
        toast.error("No rows found to bypass");
        return;
      }

      const requests = validRowsForBypass.map((row) => {
        const {
          Link,
          Date: dateStr,
          Headline,
          Summary,
          Language,
          CompanyID,
        } = row;

        const requestData = {
          link: Link,
          date: dateStr,
          headline: Headline,
          summary: Summary,
          language: Language,
          companyIds: CompanyID?.split(","),
        };

        return bypassScrapping(requestData);
      });

      const responses = await Promise.all(requests);

      const processResponseData = responses.map((item) => {
        if (
          item.data &&
          item.data.processStatus &&
          item.data.processStatus.message
        ) {
          return item.data.processStatus.message;
        }

        return {};
      });

      const failedRecords = processResponseData.filter(
        (item) => item && item.statusCode === -1
      );

      let updatedGridData = gridData.map((row) => {
        const matchedProcessData = processResponseData.find(
          (item) => item.link === row.Link
        );

        if (matchedProcessData) {
          return {
            ...row,
            status: matchedProcessData.message,
            SocialFeedId: matchedProcessData.socialFeedId,
            statusFlag: matchedProcessData.processStatusCode,
          };
        }

        return row;
      });

      await setGridData(updatedGridData);

      if (failedRecords.length) {
        toast.error(`${failedRecords.length} record(s) are getting error.`);
      } else {
        setSelectedRows([]);
        setSelectionModal([]);
      }
    } catch (error) {
      toast.error("Error bypassing records:", error.message);
    } finally {
      setBypassScrapLoading(false);
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          gap: 1,
          p: 1,
          border: (theme) => `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
        }}
      >
        <Button
          variant="outlined"
          onClick={(e) => {
            e.stopPropagation();
            if (onParse) onParse();
          }}
          size="small"
          startIcon={<Upload />}
        >
          Upload
        </Button>
        <Button
          variant="outlined"
          onClick={(e) => {
            e.stopPropagation();
            if (onAdd) onAdd();
          }}
          size="small"
          startIcon={<Add />}
        >
          Add
        </Button>
      </Box>
      <Box sx={{ display: "flex", gap: 1, mb: 1, ml: 1 }}>
        {/* Upload / Add */}

        {/* Check / Process / Bypass */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            p: 1,
            ml: 1,
            border: (theme) => `1px solid ${theme.palette.divider}`,
            borderRadius: 1,
          }}
        >
          <Button
            variant={checkLoading ? "outlined" : "contained"}
            size="small"
            onClick={handleCheckRecord}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            disabled={checkLoading}
            startIcon={
              checkLoading ? <CircularProgress size="1em" /> : <Check />
            }
          >
            Check
          </Button>
          <Button
            variant={processLoading ? "outlined" : "contained"}
            color="primary"
            size="small"
            onClick={handleProcess}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            disabled={processLoading}
            startIcon={
              processLoading ? <CircularProgress size="1em" /> : <Task />
            }
          >
            Process
          </Button>
          {buttonPermission.bypassScrap && (
            <Button
              size="small"
              variant={bypassScrapLoading ? "outlined" : "contained"}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
              onClick={handleBypassScrapping}
              disabled={bypassScrapLoading}
              startIcon={
                bypassScrapLoading ? (
                  <CircularProgress size="1em" />
                ) : (
                  <TurnSlightRight />
                )
              }
            >
              Bypass Scrapping
            </Button>
          )}
        </Box>
      </Box>
    </>
  );
};

UploadControl.propTypes = {
  onParse: PropTypes.func,
  onAdd: PropTypes.func,
  selectedRows: PropTypes.array,
  setSelectedRows: PropTypes.func,
  gridData: PropTypes.array,
  setGridData: PropTypes.func,
  setSelectionModal: PropTypes.func,
  buttonPermission: PropTypes.object,
};

export default UploadControl;
