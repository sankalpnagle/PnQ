import PropTypes from "prop-types";
import { useState } from "react";
import { url_mongo } from "../../../constants/baseUrl";
import useWebSocket from "../../../hooks/useWebSockets";
import UploadSection from "./UploadSection";
import {
  validateFileSocial,
  validateFilePrint,
  uploadPrint,
  getUploadStatus,
} from "../../../api/researchUpload/researchUpload";

const Research = ({ buttonsPermission }) => {
  const [chartStates, setChartStates] = useState({
    uploading: false,
    uploadProgress: {},
    uploadStatus: {},
  });
  const [validateLoading, setValidateLoading] = useState(false);

  // Chart validation functions
  const validateChartFile = async (file, mediaType) => {
    try {
      setValidateLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response =
        mediaType === "online"
          ? await validateFileSocial(formData)
          : await validateFilePrint(formData);

      return response;
    } catch (error) {
      console.error("Chart validation error:", error);
      throw error;
    } finally {
      setValidateLoading(false);
    }
  };

  // Chart upload functions
  const uploadChartFile = async (payload) => {
    try {
      setChartStates((prev) => ({
        ...prev,
        uploading: true,
      }));

      const { file, chartMedia = "print", clientId } = payload || {};

      if (!file) {
        throw new Error("No file selected");
      }

      const formData = new FormData();
      formData.append("file", file);
      if (chartMedia === "print") {
        formData.append("type", "print");
        formData.append("clientId", clientId || "HDFC_ERGO");
      }

      const response = await uploadPrint(formData);

      // If response contains job_id, start monitoring
      if (response.job_id) {
        setChartStates((prev) => ({
          ...prev,
          uploadProgress: {
            ...prev.uploadProgress,
            [response.job_id]: "uploading",
          },
        }));

        // Start polling for status
        pollUploadStatus(response.job_id);
      }

      return response;
    } catch (error) {
      console.error("Chart upload error:", error);
      throw error;
    } finally {
      setChartStates((prev) => ({
        ...prev,
        uploading: false,
      }));
    }
  };

  // Poll upload status
  const pollUploadStatus = async (jobId) => {
    try {
      const status = await getUploadStatus(jobId);

      setChartStates((prev) => ({
        ...prev,
        uploadStatus: {
          ...prev.uploadStatus,
          [jobId]: status,
        },
      }));

      // Continue polling if not completed
      if (status.status !== "completed" && status.status !== "failed") {
        setTimeout(() => pollUploadStatus(jobId), 2000);
      } else {
        setChartStates((prev) => ({
          ...prev,
          uploadProgress: {
            ...prev.uploadProgress,
            [jobId]: status.status,
          },
        }));
      }
    } catch (error) {
      console.error("Status polling error:", error);
    }
  };

  const handleRefresh = () => {
    // Clear any existing status
    setChartStates({
      uploading: false,
      uploadProgress: {},
      uploadStatus: {},
    });
  };

  // WebSocket connection for real-time updates
  const splittedUrl = url_mongo.split("//")[1];
  useWebSocket(`wss:${splittedUrl}/wss/jobs`);

  // onlinearticlereport_clientid
  // printarticlereport_clientid

  // isCustomReport

  return (
    <UploadSection
      onRefreshClick={handleRefresh}
      buttonPermission={buttonsPermission}
      validateChartFile={validateChartFile}
      uploadChartFile={uploadChartFile}
      chartStates={chartStates}
      validateLoading={validateLoading}
    />
  );
};

Research.propTypes = {
  buttonsPermission: PropTypes.object,
};

export default Research;
