import axiosReportAutomation from "../../../axiosReportAutomation";

// ─── Generate Report ─────────────────────────────────────────────
// Upload Excel file → pipeline runs → returns PPTX
export const generateReport = async (file, client = "BAJAJ") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("client", client);

    const response = await axiosReportAutomation.post("/generate", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "blob", // PPTX is binary
    });
    return response;
};

// ─── Validate Excel ──────────────────────────────────────────────
// Validate uploaded Excel file and get human-readable feedback
export const validateExcel = async (file, client = "BAJAJ") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("client", client);

    const response = await axiosReportAutomation.post("/validate", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};

// ─── List Reports (local) ────────────────────────────────────────
export const listReports = async () => {
    const response = await axiosReportAutomation.get("/reports");
    return response.data;
};

// ─── Download Report ─────────────────────────────────────────────
// Download previously generated report by stem
export const downloadReport = async (stem, client = "BAJAJ") => {
    const response = await axiosReportAutomation.get(
        `/download/${stem}?client=${client}`,
        { responseType: "blob" }
    );
    return response;
};

// ─── S3: Health Check ────────────────────────────────────────────
export const s3Health = async () => {
    const response = await axiosReportAutomation.get("/s3/health");
    return response.data;
};

// ─── S3: List Input Files ────────────────────────────────────────
export const s3ListInputs = async (client = "BAJAJ") => {
    const response = await axiosReportAutomation.get(`/s3/inputs/${client}`);
    return response.data;
};

// ─── S3: List Output Files ───────────────────────────────────────
export const s3ListOutputs = async (client = "BAJAJ") => {
    const response = await axiosReportAutomation.get(`/s3/outputs/${client}`);
    return response.data;
};

// ─── S3: Get Presigned Download URL ──────────────────────────────
export const s3DownloadUrl = async (client, filename, prefix = "Output") => {
    const response = await axiosReportAutomation.get("/s3/download-url", {
        params: { client, filename, prefix },
    });
    return response.data;
};

// ─── Download Format Template ────────────────────────────────────
// Download the official Excel input template (Input_Template.xlsx)
export const downloadFormatTemplate = async () => {
    const response = await axiosReportAutomation.get("/format", {
        responseType: "blob",
    });
    return response;
};

// ─── Helper: trigger file download in browser ────────────────────
export const triggerBlobDownload = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
};
