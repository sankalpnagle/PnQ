/**
 * Shared utility functions for DataGrid filtering and sorting
 * Used by both print and online MainTable components
 */

/**
 * Apply filtering to rows based on filter model
 * @param {Array} rows - Array of row data
 * @param {Object} filterModel - Filter model from DataGrid
 * @returns {Array} - Filtered rows
 */
export const applyFilteringToRows = (rows, filterModel) => {
  if (
    filterModel.items.length === 0 &&
    (!filterModel.quickFilterValues ||
      filterModel.quickFilterValues.length === 0)
  ) {
    return rows;
  }

  return rows.filter((row) => {
    const matchesItems = filterModel.items.every((filterItem) => {
      const { field, operator, value } = filterItem;
      const cellValue = row[field];

      if (cellValue === undefined || cellValue === null) return false;

      switch (operator) {
        case "contains":
          return cellValue
            .toString()
            .toLowerCase()
            .includes(value.toString().toLowerCase());
        case "equals":
          return (
            cellValue.toString().toLowerCase() ===
            value.toString().toLowerCase()
          );
        case "startsWith":
          return cellValue
            .toString()
            .toLowerCase()
            .startsWith(value.toString().toLowerCase());
        case "endsWith":
          return cellValue
            .toString()
            .toLowerCase()
            .endsWith(value.toString().toLowerCase());
        case "greaterThan":
          return cellValue > value;
        case "lessThan":
          return cellValue < value;
        case "greaterThanOrEqual":
          return cellValue >= value;
        case "lessThanOrEqual":
          return cellValue <= value;
        default:
          return true;
      }
    });

    const matchesQuickFilter =
      filterModel.quickFilterValues.length > 0
        ? filterModel.quickFilterValues.every((quickValue) => {
            return Object.values(row).some((cellValue) =>
              cellValue
                ?.toString()
                .toLowerCase()
                .includes(quickValue.toLowerCase())
            );
          })
        : true;

    // Combine logic for both items and quick filters
    if (filterModel.quickFilterLogicOperator === "and") {
      return matchesItems && matchesQuickFilter;
    } else if (filterModel.quickFilterLogicOperator === "or") {
      return matchesItems || matchesQuickFilter;
    }

    return matchesItems;
  });
};

/**
 * Apply sorting to rows based on sort model
 * @param {Array} rows - Array of row data
 * @param {Array} sortModel - Sort model from DataGrid
 * @returns {Array} - Sorted rows
 */
export const applySortingToRows = (rows, sortModel) => {
  // If no sort is applied, return the original rows
  if (!sortModel || sortModel.length === 0) {
    return rows;
  }

  const sortedRows = [...rows];
  sortedRows.sort((a, b) => {
    for (const sortItem of sortModel) {
      const { field, sort } = sortItem;

      // If 'sort' is not 'asc' or 'desc', skip this field
      if (!sort || (sort !== "asc" && sort !== "desc")) {
        return 0;
      }

      const valueA = a[field] ?? "";
      const valueB = b[field] ?? "";

      if (valueA < valueB) {
        return sort === "asc" ? -1 : 1;
      }
      if (valueA > valueB) {
        return sort === "asc" ? 1 : -1;
      }
    }
    return 0;
  });

  return sortedRows;
};

