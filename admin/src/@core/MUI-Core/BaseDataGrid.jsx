import { DataGrid as MuiDataGrid } from "@mui/x-data-grid";
import styled from "@emotion/styled";
import PropTypes from "prop-types";
import { ROW_HIGHLIGHT_COLORS } from "../../constants/colors";

const StyledDataGrid = styled(MuiDataGrid)(({ theme }) => ({
  width: "100%",
  background: theme.palette.background.paper,
  boxShadow: 3,

  // MUI DataGrid v7 - Header container wrapper (using CSS variables for reliability)
  "& .MuiDataGrid-container--top": {
    background: "var(--gradient-primary) !important",
  },
  // MUI DataGrid v7 - Top-level row for headers
  '& [data-rowindex="-1"]': {
    background: "transparent !important",
  },
  // Header styling with gradient - MUI DataGrid v7
  "& .MuiDataGrid-columnHeaders": {
    fontSize: "0.875rem",
    background: "var(--gradient-primary) !important",
    backgroundColor: "var(--primary) !important",
    color: "var(--primary-foreground) !important",
    fontWeight: "bold",
  },
  "& .MuiDataGrid-columnHeader": {
    color: "var(--primary-foreground) !important",
    backgroundColor: "transparent !important",
    "&:focus": {
      outline: "none",
    },
  },
  "& .MuiDataGrid-columnHeaderTitle": {
    fontWeight: "bold",
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-columnHeaderTitleContainer": {
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-columnHeaderTitleContainerContent": {
    color: "var(--primary-foreground) !important",
  },
  // MUI DataGrid v7 specific - inner row container
  "& .MuiDataGrid-columnHeadersInner": {
    backgroundColor: "transparent !important",
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-columnHeaderRow": {
    backgroundColor: "transparent !important",
    color: "var(--primary-foreground) !important",
  },
  // MUI DataGrid v7 - filler elements that can block the gradient
  "& .MuiDataGrid-filler": {
    backgroundColor: "transparent !important",
  },
  "& .MuiDataGrid-scrollbarFiller": {
    backgroundColor: "var(--primary) !important",
  },
  "& .MuiDataGrid-filler--pinnedRight": {
    backgroundColor: "transparent !important",
  },
  // Ensure all text in header is white
  "& [class*='MuiDataGrid-columnHeader'] span": {
    color: "var(--primary-foreground) !important",
  },
  "& [class*='MuiDataGrid-columnHeader'] div": {
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-sortIcon": {
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-menuIconButton": {
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-iconButtonContainer .MuiIconButton-root": {
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root": {
    color: "var(--primary-foreground) !important",
  },
  "& .MuiDataGrid-columnSeparator": {
    color: "var(--border)",
  },

  // Cell styling
  "& .MuiDataGrid-cell": {
    fontSize: "0.9em",
    borderBottom: "none",
    borderRight: "none",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    verticalAlign: "middle",
    "&:focus": {
      outline: "none",
      backgroundColor: `${theme.palette.primary.main}08`,
    },
    "&:focus-within": {
      outline: "none",
    },
  },

  // Row styling
  "& .MuiDataGrid-row": {
    transition: "all 0.2s ease",
    borderBottom: "none",
    "&:hover": {
      backgroundColor: `${theme.palette.primary.main}04 !important`,
      transform: "translateY(-1px)",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
    },
    "&.Mui-selected": {
      backgroundColor: `${theme.palette.primary.main}12 !important`,
      "&:hover": {
        backgroundColor: `${theme.palette.primary.main}16 !important`,
      },
    },
    "&:nth-of-type(even)": {
      backgroundColor: `${theme.palette.background.default}`,
      "&:hover": {
        backgroundColor: `${theme.palette.primary.main}06 !important`,
      },
    },
    "&:nth-of-type(odd)": {
      backgroundColor: `${theme.palette.background.paper}`,
      "&:hover": {
        backgroundColor: `${theme.palette.primary.main}04 !important`,
      },
    },
  },

  // Custom row classes from getRowClassName
  "& .MuiDataGrid-row.highlight-row": {
    backgroundColor: `${ROW_HIGHLIGHT_COLORS.warning} !important`,
    "&:hover": {
      backgroundColor: `${ROW_HIGHLIGHT_COLORS.warningHover} !important`,
    },
  },
  "& .MuiDataGrid-row.qc3-true": {
    backgroundColor: "var(--color-qc3-exact-match) !important",
    "&:hover": {
      backgroundColor: "var(--color-qc3-exact-match) !important",
    },
  },
  "& .MuiDataGrid-row.qc3-1": {
    backgroundColor: `${ROW_HIGHLIGHT_COLORS.success} !important`,
    "&:hover": {
      backgroundColor: `${ROW_HIGHLIGHT_COLORS.successHover} !important`,
    },
  },
  "& .MuiDataGrid-row.qc3-2": {
    backgroundColor: `${ROW_HIGHLIGHT_COLORS.danger} !important`,
    "&:hover": {
      backgroundColor: `${ROW_HIGHLIGHT_COLORS.dangerHover} !important`,
    },
  },
  "& .MuiDataGrid-row.qc3-3": {
    backgroundColor: `${ROW_HIGHLIGHT_COLORS.info} !important`,
    "&:hover": {
      backgroundColor: `${ROW_HIGHLIGHT_COLORS.infoHover} !important`,
    },
  },

  // Toolbar input styling
  "& .MuiToolbar-root .MuiInputBase-root": {
    border: `1px solid ${theme.palette.primary.main}`,
    borderRadius: 6,
    backgroundColor: theme.palette.background.paper,
    transition: "border-color 0.2s, box-shadow 0.2s",
  },
  "& .MuiToolbar-root .MuiInputBase-root:hover": {
    borderColor: theme.palette.primary.dark,
  },
  "& .MuiToolbar-root .MuiInputBase-root.Mui-focused": {
    borderColor: theme.palette.primary.main,
    boxShadow: `0 0 0 2px ${theme.palette.primary.main}33`,
  },
  "& .MuiInput-underline": {
    border: "1px solid",
    borderColor: "primary.main",
    borderRadius: 4,
    padding: "2px 8px",
    backgroundColor: "background.paper",
    "&:hover": {
      borderColor: "primary.main",
    },
    "&::before, &::after": {
      display: "none",
    },
  },
  "& .MuiInputBase-input": {
    fontSize: "0.8rem",
    padding: "6px 0",
  },
  "& .MuiToolbar-root .MuiInputBase-root:before, & .MuiToolbar-root .MuiInputBase-root:after":
  {
    display: "none",
  },
  "& .MuiToolbar-root .MuiInputBase-input": {
    fontSize: "0.8rem",
    padding: "6px 8px",
  },

  // Action button styling
  "& .MuiButtonBase-root.MuiButton-root": {
    bgcolor: "background.paper",
    color: "primary.main",
    borderRadius: "8px",
    border: "1px solid",
    borderColor: "divider",
    boxShadow: "rgba(0, 0, 0, 0.05) 0px 0px 0px 1px",
    px: 4,
    fontWeight: 700,
    fontSize: "0.8em",
    textTransform: "uppercase",
    transition: "all 0.2s ease",
    "& .MuiButton-startIcon>*": {
      fontSize: "large",
    },
    "&:hover": {
      bgcolor: "background.paper",
      color: "primary.main",
      fontWeight: 900,
      fontSize: "0.85em",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15), 0 2px 4px rgba(0, 0, 0, 0.1)",
      transform: "translateY(-1px)",
      borderColor: "primary.main",
    },
    "&:active": {
      transform: "translateY(0)",
      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.1)",
    },
  },
  '& [data-testid="FilterListIcon"]': {
    color: "primary.main",
    fontSize: "1.2rem",
    marginRight: "4px",
    fontWeight: 900,
  },
  "& .MuiDataGrid-filterForm": {
    "& .MuiFormControl-root": {
      "& input": {
        border: "2px solid blue",
        borderRadius: "4px",
      },
    },
  },
}));

const BaseDataGrid = (props) => {
  const {
    slots,
    slotProps,
    exportFilename,
    disableExport,
    sx: propsSx,
    ...rest
  } = props;

  const generateExportFilename = () => {
    if (exportFilename) {
      const currentDate = new Date().toISOString().split("T")[0];
      return `${exportFilename}-${currentDate}.xlsx`;
    }
    return null;
  };

  const enhancedSlotProps = {
    ...slotProps,
    toolbar: {
      ...slotProps?.toolbar,
      apiRef: rest.apiRef,
      rows: rest.rows,
      columns: rest.columns,
      exportFilename: generateExportFilename(),
      showExport: !disableExport,
    },
  };

  return (
    <StyledDataGrid
      disableColumnSelector
      disableRowSelectionOnClick
      disableColumnMenu
      hideFooter
      hideFooterSelectedRowCount
      hideFooterPagination
      columnHeaderHeight={56}
      initialState={{
        pagination: { paginationModel: { pageSize: 100, page: 0 } },
      }}
      pageSizeOptions={[25, 50, 100]}
      slots={{
        ...slots,
      }}
      slotProps={enhancedSlotProps}
      sx={{
        // MUI DataGrid v7 header fix - sx prop for highest specificity
        "& .MuiDataGrid-container--top": {
          background: "var(--gradient-primary) !important",
        },
        "& .MuiDataGrid-columnHeaders": {
          background: "var(--gradient-primary) !important",
        },
        '& [class*="container--top"]': {
          background: "var(--gradient-primary) !important",
        },
        "& .MuiDataGrid-container--top *": {
          backgroundColor: "transparent !important",
        },
        "& .MuiDataGrid-columnHeaderTitle": {
          color: "var(--primary-foreground) !important",
          fontWeight: "bold !important",
        },
        "& .MuiDataGrid-columnHeader": {
          color: "var(--primary-foreground) !important",
        },
        ...propsSx,
      }}
      {...rest}
    />
  );
};

BaseDataGrid.propTypes = {
  slots: PropTypes.object,
  slotProps: PropTypes.object,
  exportFilename: PropTypes.string,
  disableExport: PropTypes.bool,
  sx: PropTypes.object,
};

export default BaseDataGrid;
