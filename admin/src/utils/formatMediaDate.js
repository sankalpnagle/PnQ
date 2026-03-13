import { format } from "date-fns";

/**
 * Format date based on media type
 * @param {Date | string | undefined | null}
 * @param {"online" | "print"}
 * @returns {string}
 */
export function formatMediaDate(date, mediaType) {
  if (!date) return "";

  try {
    const parsedDate = new Date(date);
    const formatStr =
      mediaType === "online" ? "yyyy-MM-dd HH:mm" : "yyyy-MM-dd";
    return format(parsedDate, formatStr);
  } catch (error) {
    console.error("Invalid date passed to formatMediaDate:", date);
    return "";
  }
}
