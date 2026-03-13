import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import EventIcon from "@mui/icons-material/Event";
import { green, orange } from "@mui/material/colors";
import PropTypes from "prop-types";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import BaseChip from "../../@core/MUI-Core/BaseChip";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import * as XLSX from "xlsx";

const ClientMasterGrid = ({
  data = [],
  loading,
  selectionModal,
  setSelectionModal,
  setSelectedItems,
  onEditClient,
}) => {

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-GB");
    } catch (error) {
      return "-";
    }
  };

  const getEndDateColor = (dateString) => {
    if (!dateString) return "inherit";
    try {
      const endDate = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);

      // Calculate two months from now
      const twoMonthsFromNow = new Date();
      twoMonthsFromNow.setMonth(twoMonthsFromNow.getMonth() + 2);
      twoMonthsFromNow.setHours(0, 0, 0, 0);

      // Red if past date (end date is before today)
      if (endDate < today) {
        return "error.main";
      }

      // Orange if within last two months (end date is between today and two months from now)
      if (endDate >= today && endDate <= twoMonthsFromNow) {
        return "warning.main";
      }

      return "inherit";
    } catch (error) {
      return "inherit";
    }
  };

  const columns = [
    {
      field: "edit",
      headerName: "Edit",
      width: 100,
      renderCell: (params) => (
        <IconButton color="primary" onClick={() => onEditClient(params.row)}>
          <EditNoteIcon style={{ cursor: "pointer", marginRight: 10 }} />
        </IconButton>
      ),
      sortable: false,
      filterable: false,
    },
    { field: "clientId", headerName: "Client ID", width: 150 },
    { field: "clientName", headerName: "Client Name", width: 200 },
    { field: "clientGroupId", headerName: "Client Group ID", width: 150 },
    {
      field: "fromDate",
      headerName: "Subscription Start",
      width: 150,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <EventIcon fontSize="small" color="action" />
          <Typography variant="body2">
            {formatDate(params.row.fromDate)}
          </Typography>
        </Box>
      ),
    },
    {
      field: "toDate",
      headerName: "Subscription End",
      width: 150,
      renderCell: (params) => {
        const dateColor = getEndDateColor(params.row.toDate);
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <EventIcon fontSize="small" color="action" />
            <Typography
              variant="body2"
              sx={{
                color: dateColor,
                fontWeight: dateColor !== "inherit" ? 600 : 400,
              }}
            >
              {formatDate(params.row.toDate)}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "isActive",
      headerName: "Is Active",
      width: 130,
      renderCell: (params) => (
        <BaseChip
          label={params.value === "Y" ? "Active" : "Inactive"}
          color={params.value === "Y" ? "success" : "warning"}
          sx={{
            borderColor: params.value === "Y" ? green[500] : orange[500],
            color: params.value === "Y" ? green[700] : orange[700],
            backgroundColor: params.value === "Y" ? green[50] : orange[50],
          }}
        />
      ),
    },
    {
      field: "companies",
      headerName: "Companies",
      width: 350,
      renderCell: (params) => {
        const companies = params.row.clientCompanies || [];

        if (!companies || companies.length === 0) {
          return <Typography variant="body2">-</Typography>;
        }

        const visibleCompanies = companies.slice(0, 2);
        const remainingCompanies = companies.slice(2);

        return (
          <Box
            sx={{
              display: "flex",
              gap: 0.5,
              alignItems: "center",
              width: "100%",
              minWidth: 0,
            }}
          >
            {visibleCompanies.map((company, index) => (
              <BaseChip
                key={company?.companyId || index}
                label={company?.companyName || company?.companyId || "N/A"}
                size="small"
                variant="outlined"
                color="primary"
                sx={{ flexShrink: 0 }}
              />
            ))}
            {remainingCompanies.length > 0 && (
              <Tooltip
                title={
                  <Box sx={{ p: 1 }}>
                    {remainingCompanies.map((company, index) => (
                      <Typography
                        key={company?.companyId || index}
                        variant="body2"
                        sx={{ mb: 0.5 }}
                      >
                        {company?.companyName || company?.companyId || "N/A"}
                      </Typography>
                    ))}
                  </Box>
                }
                arrow
                placement="top"
              >
                <Box
                  component="span"
                  sx={{ display: "inline-flex", alignItems: "center" }}
                >
                  <BaseChip
                    label={`+${remainingCompanies.length} More`}
                    size="small"
                    variant="outlined"
                    color="default"
                    sx={{ cursor: "pointer", flexShrink: 0 }}
                  />
                </Box>
              </Tooltip>
            )}
          </Box>
        );
      },
    },
  ];

  const rows = data.map((item, index) => ({
    id: index,
    ...item,
  }));

  const handleSelectionModal = (newSelection) => {
    setSelectionModal(newSelection);
    const selectedRows = rows.filter((row) => newSelection.includes(row.id));
    setSelectedItems(selectedRows);
  };

  const handleExport = () => {
    // Use setTimeout to prevent UI freezing
    setTimeout(() => {
      try {
        // Determine which rows to export (selected rows or all rows)
        const rowsToExport =
          selectionModal && selectionModal.length > 0
            ? rows.filter((row) => selectionModal.includes(row.id))
            : rows;

        if (!rowsToExport || rowsToExport.length === 0) {
          return;
        }

        // Create one row per company (denormalized structure for efficiency)
        // This prevents creating hundreds of empty columns
        const exportData = [];

        rowsToExport.forEach((row) => {
          const companies = row.clientCompanies || [];

          // If client has no companies, still export client info once
          if (companies.length === 0) {
            exportData.push({
              "Client ID": row.clientId || "",
              "Client Name": row.clientName || "",
              "Client Group ID": row.clientGroupId || "",
              "Client Subscription Start": formatDate(row.fromDate),
              "Client Subscription End": formatDate(row.toDate),
              "Client Is Active": row.isActive === "Y" ? "Active" : "Inactive",
              "Company ID": "",
              "Company Name": "",
              "Company Subscription Start": "",
              "Company Subscription End": "",
              "Company Is Active": "",
            });
          } else {
            // Create one row for each company
            companies.forEach((company) => {
              exportData.push({
                "Client ID": row.clientId || "",
                "Client Name": row.clientName || "",
                "Client Group ID": row.clientGroupId || "",
                "Client Subscription Start": formatDate(row.fromDate),
                "Client Subscription End": formatDate(row.toDate),
                "Client Is Active":
                  row.isActive === "Y" ? "Active" : "Inactive",
                "Company ID": company.companyId || "",
                "Company Name": company.companyName || "",
                "Company Subscription Start": formatDate(company.fromDate),
                "Company Subscription End": formatDate(company.toDate),
                "Company Is Active":
                  company.isActive === "Y" ? "Active" : "Inactive",
              });
            });
          }
        });

        // Create worksheet and workbook
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Client Master");

        // Generate filename with current date
        const currentDate = new Date().toISOString().split("T")[0];
        const filename = `client-master-export-${currentDate}.xlsx`;

        // Write file
        XLSX.writeFile(workbook, filename);
      } catch (error) {
        console.error("Export error:", error);
      }
    }, 0);
  };

  const extraActions = [
    {
      label: "Export All columns",
      tooltip: "Export selected rows",
      icon: <FileDownloadIcon />,
      onClick: () => handleExport(),
    },
  ];

  return (
    <>
      <Box sx={{ height: "80vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          checkboxSelection
          loading={loading}
          density="medium"
          exportFilename={`client-master`}
          slots={{ toolbar: BaseToolbar }}
          slotProps={{
            toolbar: {
              extraActions,
            },
          }}
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={handleSelectionModal}
        />
      </Box>
    </>
  );
};

ClientMasterGrid.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      clientId: PropTypes.string.isRequired,
      clientName: PropTypes.string.isRequired,
      clientGroupId: PropTypes.string.isRequired,
      isActive: PropTypes.string.isRequired,
      fromDate: PropTypes.string,
      toDate: PropTypes.string,
      clientCompanies: PropTypes.arrayOf(
        PropTypes.shape({
          companyId: PropTypes.string,
          companyName: PropTypes.string,
          fromDate: PropTypes.string,
          toDate: PropTypes.string,
          isActive: PropTypes.string,
        })
      ),
    })
  ).isRequired,
  loading: PropTypes.bool.isRequired,
  selectionModal: PropTypes.array.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  onEditClient: PropTypes.func.isRequired,
};

export default ClientMasterGrid;
