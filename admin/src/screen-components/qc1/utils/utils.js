export function mapYesNoAllToBinary(value) {
  switch (value) {
    case "Yes":
      return "Y";
    case "No":
      return "N";
    case "All":
      return "ALL";
    default:
      return value;
  }
}

export function mapBinaryToYesNoAll(value) {
  switch (value) {
    case 1:
      return "Y";
    case "0":
      return "N";
    case 2:
      return "ALL";
    case 3:
      return "PY";
    case 4:
      return "PN";
    default:
      return value;
  }
}

export function replaceImageWithPdf(url) {
  if (!url || typeof url !== "string") return url;

  // If already a PDF, return as-is
  if (/\.pdf(\?|$)/i.test(url)) {
    return url;
  }

  // Replace only file extension at the end
  return url.replace(/\.(jpg|jpeg|png)(\?|$)/i, ".pdf$2");
}
