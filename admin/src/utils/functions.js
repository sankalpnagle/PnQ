/**
 * Converts a string to title case
 * @param {string} str - The string to convert
 * @returns {string} - The title-cased string
 */
export function toTitleCase(str) {
    if (!str || typeof str !== 'string') return '';
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

/**
 * Converts camelCase to Sentence Case
 * @param {string} str - The camelCase string
 * @returns {string} - The sentence-cased string
 */
export function camelCaseToSentenceCase(str) {
    if (!str || typeof str !== 'string') return '';
    return str
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, char => char.toUpperCase())
        .trim();
}

/**
 * Checks if a value is a boolean
 * @param {any} value - The value to check
 * @returns {boolean} - True if the value is a boolean
 */
export function isBoolean(value) {
    return typeof value === 'boolean';
}

/**
 * Checks if a value is a date string
 * @param {any} value - The value to check
 * @returns {boolean} - True if the value is a date string
 */
export function isDateString(value) {
    if (typeof value !== 'string') return false;
    // Match strict ISO date-time format: YYYY-MM-DDTHH:mm:ss
    const isoDateTimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
    return isoDateTimeRegex.test(value);
}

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
