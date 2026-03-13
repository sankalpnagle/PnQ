/**
 * Checks if a value is empty
 * @param {any} value - The value to check
 * @returns {boolean} - True if the value is empty
 */
export function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Selects specific properties from an object
 * @param {object} obj - The source object
 * @param {string[]} keys - Array of keys to select
 * @returns {object} - Object with only the selected keys
 */
export function selectProps(obj, keys) {
  if (!obj || typeof obj !== 'object') return {};
  const result = {};
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}

/**
 * Parses a comma-separated string
 * @param {string|any} value - The value to parse
 * @returns {string} - The parsed string
 */
export function parseCommaSeparatedString(value) {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.join(',');
  }
  return String(value || '');
}

