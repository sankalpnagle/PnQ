const languageList = [
  { id: "as", name: "Assamese", order: 12 },
  { id: "bn", name: "Bengali", order: 3 },
  { id: "gu", name: "Gujarati", order: 5 },
  { id: "hi", name: "Hindi", order: 2 },
  { id: "kn", name: "Kannada", order: 8 },
  { id: "en", name: "English", order: 1 },
  { id: "ml", name: "Malayalam", order: 9 },
  { id: "mni", name: "Manipuri", order: 15 },
  { id: "mr", name: "Marathi", order: 4 },
  { id: "ne", name: "Nepali", order: 16 },
  { id: "or", name: "Odia (Oriya)", order: 10 },
  { id: "pa", name: "Punjabi", order: 11 },
  { id: "sa", name: "Sanskrit", order: 14 },
  { id: "ta", name: "Tamil", order: 6 },
  { id: "te", name: "Telugu", order: 7 },
  { id: "ur", name: "Urdu", order: 13 },
];

/**
 * Get language name from id or id from name.
 * @param {string} value - The language id or name to search for.
 * @param {'idToName'|'nameToId'} mode - Conversion mode.
 * @returns {string|null} - Returns the matched name or id, or null if not found.
 */
export function getLanguageValue(value, mode = "idToName") {
  if (!value) return null;

  if (mode === "idToName") {
    const found = languageList.find(
      (lang) => lang.id.toLowerCase() === value.toLowerCase()
    );
    return found ? found.name : null;
  }

  if (mode === "nameToId") {
    const found = languageList.find(
      (lang) => lang.name.toLowerCase() === value.toLowerCase()
    );
    return found ? found.id : null;
  }

  return null;
}
