const editableCells = (value) => {
  const editableValues = new Set([
    "headline",
    "remarks",
    "keyword",
    "detailSummary",
    "headSummary",
    "authorName",
    "tone",
    "prominence",
    "subject",
    "subcategory",
    "reportingTone",
    "reportingSubject",
    "manualProminence",
    "author",
    "headerSpace",
  ]);

  return editableValues.has(value);
};

export default editableCells;
