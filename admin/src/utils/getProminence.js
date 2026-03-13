const prominenceMap = new Map([
  [1, "Headline(1.0)"],
  [0.9, "Lead Para/First Para(0.9)"],
  [0.8, "High Prominence(0.8)"],
  [0.5, "Medium Prominence(0.5)"],
  [0.2, "Low Prominence(0.2)"],
  [0.05, "Passing(0.05)"],
  [0.01, "Passing(0.01)"],
]);

export const getProminence = (input, isValue) => {
  console.log("getProminence called with input:", input, "isValue:", isValue);
  if (isValue) {
    for (let [value, prominence] of prominenceMap.entries()) {
      if (prominence === input) {
        return value;
      }
    }
    return "";
  } else {
    return prominenceMap.get(input) || "";
  }
};
