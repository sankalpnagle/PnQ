/**
 * Shim for @mui/material/version (not provided in @mui/material v5).
 * @mui/x-date-pickers expects this for version checks.
 */
export function major(version) {
  if (typeof version !== 'string') return 0
  const n = parseInt(version.split('.')[0], 10)
  return Number.isNaN(n) ? 0 : n
}
