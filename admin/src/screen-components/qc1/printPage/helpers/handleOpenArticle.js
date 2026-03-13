export const handleOpenArticle = (link) => {
  try {
    // Open in a new tab
    window.open(
      `/articleView/download-file/${link}`,
      "_blank",
      "noopener,noreferrer"
    );

    // Copy to clipboard (optional, remove if not needed)
    navigator.clipboard.writeText(link);
  } catch (err) {
    console.error("handleOpenArticle error:", err);
  }
};
