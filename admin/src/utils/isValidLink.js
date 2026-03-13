/**
 * Checks whether a given string is a valid HTTP(S) URL.
 * @param {string} url - The URL string to validate.
 * @returns {boolean} - Returns true if the URL is valid, false otherwise.
 */
export const isValidLink = (url) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (e) {
    return false;
  }
};
