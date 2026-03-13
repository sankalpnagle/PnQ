export const getRowClass = (rowData, prominence, tone, subject) => {
  // const statusCheck =
  //   rowData.qc2 === "No" &&
  //   (rowData.qc3Status === "Z" || rowData.qc3Status === "Y");

  const statusCheck = !rowData.qc2Status && rowData?.qc3Status;

  const isValidValue = (value) =>
    value !== undefined && value !== "Unknown" && value !== "";

  const fieldsCheck =
    isValidValue(rowData[prominence]) &&
    isValidValue(rowData[subject]) &&
    isValidValue(rowData[tone]);

  if (statusCheck && fieldsCheck) {
    return "accept";
  }
  return "";
};
