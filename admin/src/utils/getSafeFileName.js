export const getSafeFilename = (clientName = "client") => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 19).replace(/[:T]/g, "-");
  // Handle null, undefined, or empty string values
  const safeClientName = clientName || "client";
  const safeClient = safeClientName.replace(/[^a-zA-Z0-9-_]/g, "_");
  return `${safeClient}_${dateStr}`;
};
