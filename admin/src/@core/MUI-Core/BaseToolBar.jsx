import PropTypes from "prop-types";
import {
  GridToolbarContainer,
  GridToolbarQuickFilter,
  GridToolbarFilterButton,
  GridPagination,
} from "@mui/x-data-grid";
import {
  Box,
  Tooltip,
  Button,
  styled,
  useTheme,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Menu,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import * as XLSX from "xlsx";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { snack } from "../providers/SnackProvider";

// Reusable styled MUI button
const ToolbarButton = styled(Button)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "0.75rem",
  //   textTransform: "none",
  minWidth: "unset",
  padding: "4px 8px",
  flexShrink: 0,
}));

// Default Filter Button
const StyledFilterButton = styled(GridToolbarFilterButton)(({ theme }) => ({
  fontWeight: "bold",
  fontSize: "0.75rem",
  textTransform: "none",
  minWidth: "unset",
  padding: "4px 8px",
  flexShrink: 0,
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
}));

const BaseToolbar = ({
  extraActions = [],
  showPagination = true,
  title,
  showExport = true,
  apiRef,
  rows = [],
  columns = [],
  exportFilename,
}) => {
  const theme = useTheme();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);
  const handleMoreClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMoreClose = () => {
    setAnchorEl(null);
  };

  // Global XLSX export function
  const handleExportToXLSX = () => {
    try {
      // Get current route name
      const routeName = location.pathname.split("/").pop() || "data-export";

      // Get current date in YYYY-MM-DD format
      const currentDate = new Date().toISOString().split("T")[0];

      // Create filename (use custom name if provided, otherwise generate from route)
      const filename = exportFilename || `${routeName}-${currentDate}.xlsx`;

      // Always use the provided rows prop to ensure we export all data
      // apiRef.getRows() might return filtered/paginated data
      let dataToExport = rows;

    

      // Prepare data for export
      const exportData = dataToExport.map((row, index) => {
        const exportRow = {};
        columns.forEach((col) => {
          if (col.field && col.field !== "action") {
            let value = row[col.field];

            // Clean up the value for Excel
            if (typeof value === "object" && value !== null) {
              exportRow[col.headerName || col.field] = JSON.stringify(value);
            } else {
              exportRow[col.headerName || col.field] = value || "";
            }
          }
        });
        return exportRow;
      });

      // Validate export data
      if (!exportData || exportData.length === 0) {
        snack.error("No data to export");
        return;
      }

      // Check if any row has actual data
      const hasData = exportData.some((row) => {
        return Object.values(row).some(
          (val) => val !== "" && val !== null && val !== undefined
        );
      });

      if (!hasData) {
        snack.error("No data found in rows to export");
       
        return;
      }

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths based on column definitions
      const colWidths = columns
        .filter((col) => col.field && col.field !== "action")
        .map((col) => ({
          width: col.width ? Math.min(Math.max(col.width / 8, 10), 50) : 15,
        }));

      if (colWidths.length > 0) {
        ws["!cols"] = colWidths;
      }

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, "Data Export");

      // Export file
      XLSX.writeFile(wb, filename);

      snack.success(`Exported to ${filename}`);
    } catch (error) {
      console.error("Export error:", error);
      snack.error("Failed to export data");
    }
  };

  const defaultActions = [
    {
      label: "Filter",
      tooltip: "Filter",
      Component: StyledFilterButton,
      show: true,
    },
    {
      label: "Export XLSX",
      tooltip: "Export to Excel",
      onClick: handleExportToXLSX,
      icon: <FileDownloadIcon />,
      show: showExport,
    },
  ].filter((i) => i.show);

  const mergedActions = [...extraActions, ...defaultActions];
  const mainActions = mergedActions.filter((a) => !a.isMoreMenu);
  const moreActions = mergedActions.filter((a) => a.isMoreMenu);

  return (
    <GridToolbarContainer
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        px: 2,
        py: 1,
        borderBottom: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      <>
        {!!title && <Typography>{title}</Typography>}
        {/* LEFT: Basic Quick Filter */}
        <GridToolbarQuickFilter />
      </>

      {/* RIGHT: Actions */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        {mainActions.map(
          (
            {
              label,
              icon,
              onClick,
              tooltip,
              Component,
              disabled,
              condition = true,
            },
            index
          ) =>
            condition &&
            (Component ? (
              <Tooltip title={tooltip} key={label || index}>
                <span>
                  <Component startIcon={icon}>{label}</Component>
                </span>
              </Tooltip>
            ) : (
              <Tooltip title={tooltip} key={label || index}>
                <span>
                  <ToolbarButton
                    startIcon={icon}
                    onClick={onClick}
                    disabled={disabled}
                  >
                    {label}
                  </ToolbarButton>
                </span>
              </Tooltip>
            ))
        )}

        {moreActions.length > 0 && (
          <>
            <ToolbarButton
              onClick={handleMoreClick}
              size="small"
              startIcon={<MoreHorizIcon />}
            >
              More
            </ToolbarButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMoreClose}
            >
              {moreActions.map(({ label, icon, Component, onClick,condition }, idx) => (
                condition && (
                <MenuItem
                  key={idx}
                  onClick={() => {
                    onClick?.();
                    handleMoreClose();
                  }}
                >
                  {Component ? (
                    <Component startIcon={icon}>{label}</Component>
                  ) : (
                    <>
                      {icon && <ListItemIcon>{icon}</ListItemIcon>}
                      <ListItemText>{label}</ListItemText>
                    </>
                  )}
                </MenuItem>
                )
              ))}
            </Menu>
          </>
        )}

        {showPagination && (
          <GridPagination
            sx={{
              "& .MuiTablePagination-selectLabel": {
                display: "none",
              },
              "& .MuiTablePagination-select": {
                display: "none",
              },
              "& .MuiTablePagination-input": {
                display: "none",
              },
              "& .MuiSelect-icon": {
                display: "none",
              },
              "& .MuiTablePagination-actions": {
                marginLeft: "auto",
                "& .MuiIconButton-root": {
                  color: "primary.main", // Use theme color for arrows
                  "&:hover": {
                    backgroundColor: "action.hover", // Optional: subtle hover effect
                  },
                  "&.Mui-disabled": {
                    color: "text.disabled", // Optional: dim disabled arrows
                  },
                },
              },
            }}
          />
        )}
      </Box>
    </GridToolbarContainer>
  );
};

BaseToolbar.propTypes = {
  extraActions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      tooltip: PropTypes.string,
      icon: PropTypes.node,
      onClick: PropTypes.func,
      Component: PropTypes.elementType,
      disabled: PropTypes.bool,
      condition: PropTypes.bool,
    })
  ),
  showPagination: PropTypes.bool,
  title: PropTypes.string,
  showExport: PropTypes.bool,
  apiRef: PropTypes.object,
  rows: PropTypes.array,
  columns: PropTypes.array,
  exportFilename: PropTypes.string,
};

export default BaseToolbar;
