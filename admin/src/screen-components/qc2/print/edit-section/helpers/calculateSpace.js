//  * get prominence
const getProminenceValue = (prominenceString) => {
  switch (prominenceString) {
    case "Headline(1.0)":
      return 1.0;
    case "Lead Para/First Para(0.9)":
      return 0.9;
    case "High Prominence(0.8)":
      return 0.8;
    case "Medium Prominence(0.5)":
      return 0.5;
    case "Low Prominence(0.2)":
      return 0.2;
    case "Passing(0.05)":
      return 0.05;
    case "Passing(0.01)":
      return 0.01;
    default:
      return 0;
  }
};
export const calculateSpace = (row, isHeaderSpace, prominence, editValue) => {
  if (isHeaderSpace && !prominence) {
    return (
      getProminenceValue(row.manualProminence) * parseFloat(editValue)
    ).toFixed(2);
  }

  if (isHeaderSpace && prominence) {
    return parseFloat(editValue * getProminenceValue(prominence)).toFixed(2);
  }

  if (!isHeaderSpace && prominence) {
    return parseFloat(getProminenceValue(prominence) * row.headerSpace).toFixed(
      2
    );
  }

  return row.space ?? "0.00";
};
