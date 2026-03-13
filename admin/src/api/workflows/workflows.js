import axiosInstance from "../../../axiosConfig";

/**
 * Fetch all workflows (agent history) with optional filters
 * @param {Object} params - Filter parameters
 * @param {string} params.agentId - Filter by agent ID
 * @param {string} params.startDate - Start date filter
 * @param {string} params.endDate - End date filter
 * @returns {Promise} API response
 */
export const fetchWorkflows = async (params = {}) => {
  const response = await axiosInstance.get("/agentHistory", { params });
  return response.data;
};

/**
 * Fetch available agents for the current user
 * @returns {Promise} API response with list of agents
 */
export const fetchAgents = async () => {
  const response = await axiosInstance.get("/agents");
  return response.data;
};

/**
 * Fetch agent configuration by ID
 * @param {string} agentId - Agent ID
 * @returns {Promise} API response with agent configuration
 */
export const fetchAgentConfig = async (agentId) => {
  const response = await axiosInstance.get(`/agents/${agentId}`);
  return response.data;
};

/**
 * Create a new workflow
 * @param {Object} workflowData - Workflow creation data
 * @param {string} workflowData.agentId - Agent ID
 * @param {Object} workflowData.input - Input data (text, files, metadata)
 * @returns {Promise} API response
 */
export const createWorkflow = async (workflowData) => {
  const response = await axiosInstance.post("/agentHistory", workflowData);
  return response.data;
};

/**
 * Fetch workflow details by ID
 * @param {string} workflowId - Workflow ID
 * @returns {Promise} API response
 */
export const fetchWorkflowDetails = async (workflowId) => {
  const response = await axiosInstance.get(`/agentHistory/${workflowId}`);
  return response.data;
};

/**
 * Upload file for workflow
 * @param {FormData} formData - Form data with file
 * @returns {Promise} API response with file ID
 */
export const uploadWorkflowFile = async (formData) => {
  const response = await axiosInstance.post("/files/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Download file by file ID
 * @param {string} fileId - File ID
 * @returns {Promise} Blob response
 */
export const downloadWorkflowFile = async (fileId) => {
  const response = await axiosInstance.get(`/files/${fileId}`, {
    responseType: "blob",
  });
  return response;
};



