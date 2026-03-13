// base modal for generating query
export const generateSocialMediaQuery = (media, queryHint) => {
  let generatedQuery = "";

  const abbreviationMatch = String(queryHint).match(/\(([^)]+)\)/);
  const abbreviation = abbreviationMatch ? abbreviationMatch[1].trim() : "";

  const cleanedQueryHint = queryHint
    .replace(/\s?(LTD|LIMITED|PVT)\s?/gi, "")
    .trim();

  const fullName = cleanedQueryHint.replace(/\(.*?\)/g, "").trim();

  if (media.toLowerCase() === "youtube") {
    generatedQuery = `(${fullName} OR ${fullName
      .split(" ")
      .join(
        ""
      )} OR @official_${abbreviation.toLowerCase()} OR ${fullName.replace(
      /\s/g,
      ""
    )})`;

    if (abbreviation) {
      generatedQuery += ` OR ${abbreviation} ${fullName.split(" ")[0]}`;
    }
  } else if (
    media.toLowerCase() === "facebook" ||
    media.toLowerCase() === "x"
  ) {
    generatedQuery = fullName.replace(/\s+/g, "").toLowerCase();
  }

  return generatedQuery;
};
