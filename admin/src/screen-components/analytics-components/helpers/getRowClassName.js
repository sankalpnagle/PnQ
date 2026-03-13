export const getRowClassName = (params) => {
  const { data } = params.row;

  // Ensure qc1 and qc2 values are defined
  if (
    data &&
    typeof data.qc1 !== "undefined" &&
    typeof data.qc2 !== "undefined"
  ) {
    const thresholdHigh = 50;
    const thresholdLow = 10;

    if (data.qc1 > thresholdHigh || data.qc2 > thresholdHigh) {
      return "row-high-value";
    } else if (data.qc1 < thresholdLow || data.qc2 < thresholdLow) {
      return "row-low-value";
    }
  }

  return "";
};
