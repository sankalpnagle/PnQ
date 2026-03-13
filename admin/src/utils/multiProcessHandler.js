/**
 * Handles API response in common structure: { data: { processStatus: { log: { errors: [], success: [] } } } }
 * Always returns a safe array of results with type added.
 *
 * @param {object} response - Axios response object
 * @returns {Array} - [{ ...item, type: 'error'|'success' }]
 */
export function handleApiMultiProcess(response) {
  try {
    // Extract process log safely
    const log = response?.data?.processStatus?.log ?? {};

    // Always ensure arrays
    const errors = Array.isArray(log?.errors) ? log.errors : [];
    const success = Array.isArray(log?.success) ? log.success : [];

    // Add type field
    const includedError = errors.map((e) => ({ ...e, type: "error" }));
    const includedSuccess = success.map((s) => ({ ...s, type: "success" }));

    return [...includedSuccess, ...includedError];
  } catch (err) {
    console.error("handleApiMultiProcess failed:", err);
    // Return empty array instead of breaking app
    return [];
  }
}
