const tonalityMap = new Map([
  [2, "Positive"],
  [-1, "Negative"],
  [1, "Neutral"],
  [-0.25, "Slightly Negative"],
  [1.25, "Slightly Positive"],
]);

export const getTonality = (input, isValue) => {
  if (isValue) {
    for (let [value, tonality] of tonalityMap.entries()) {
      if (tonality === input) {
        return value;
      }
    }
    return "";
  } else {
    return tonalityMap.get(input) || "";
  }
};
