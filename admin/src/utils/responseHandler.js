import toast from "react-hot-toast";

/**
 * Handles API response in common structure: { responseData: { data: [] } }
 * @param {object} response - Axios response object
 * @param {function} setData - React state setter function
 * @param {string} noDataMsg - Optional message when no data found
 */
export function handleApiResponse(
  response,
  setData,
  noDataMsg = "No data found"
) {
  const data = response?.data?.responseData?.data || [];

  if (data.length > 0) {
    setData(data);
  } else {
    setData([]);
    toast(noDataMsg);
  }
}
