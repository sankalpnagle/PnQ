import PropTypes from "prop-types";
import { Box, IconButton } from "@mui/material";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { Fragment, useState } from "react";
import CompanyFormModal from "./EditModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import BaseChip from "../../@core/MUI-Core/BaseChip";
import { green, orange } from "@mui/material/colors";

const DataGrid = ({ data, setSelectedRows = () => {} }) => {
  const [open, setOpen] = useState(false);
  const [rowId, setRowId] = useState(null);

  const handleOpen = (rowId) => {
    setRowId(rowId);
    setOpen(true);
  };
  const handleClose = () => setOpen(false);

  const handleRowSelectionChange = (selectedRowIds) => {
    const selectedData = selectedRowIds.map((id) =>
      rows.find((row) => row.id === id)
    );
    setSelectedRows(selectedData);
  };

  const columns = [
    {
      field: "_",
      headerName: "Edit",
      width: 60,
      renderCell: (params) => (
        <IconButton onClick={() => handleOpen(params.row)}>
          <EditNoteIcon />
        </IconButton>
      ),
    },
    { field: "companyId", headerName: "Company ID", width: 130 },
    { field: "companyName", headerName: "Company Name", width: 200 },
    { field: "parentCompany", headerName: "Parent Company", width: 200 },
    { field: "industry", headerName: "Industry", width: 150 },
    { field: "shortCompany", headerName: "Short Company", width: 150 },
    {
      field: "isActive",
      headerName: "Active",
      width: 100,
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
    { field: "country", headerName: "Country", width: 100 },
    { field: "ceo", headerName: "CEO", width: 100 },
    { field: "products", headerName: "Products", width: 100 },
    { field: "companyKeywords", headerName: "Company Keywords", width: 100 },
    { field: "industryKeywords", headerName: "Industry Keywords", width: 100 },
    { field: "keyPeoples", headerName: "Key Peoples", width: 100 },
  ];

  const rows = data.map((item, index) => ({
    id: index,
    companyId: item?.companyInfo?.companyId,
    companyName: item?.companyInfo?.companyName,
    parentCompany: item?.companyInfo?.parentCompany,
    industry: item?.companyInfo?.industry,
    shortCompany: item?.companyInfo?.shortCompany,
    country: item?.companyInfo?.countryName,
    countryId: item?.companyInfo?.countryId,
    hasSubcategory: item?.companyInfo?.hasSubCategory,
    isActive: item?.companyInfo?.isActive,
    // * keyword related
    ceo: item?.keywordInfo?.ceo,
    products: item?.keywordInfo?.product,
    companyKeywords: item?.keywordInfo?.companyKeyword,
    industryKeywords: item?.keywordInfo?.industryKeyword,
    keyPeoples: item?.keywordInfo?.keyPeople,
  }));
  return (
    <Fragment>
      <Box sx={{ height: "75vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          slots={{ toolbar: BaseToolbar }}
          density="compact"
          exportFilename={`company-master`}
          checkboxSelection
          onRowSelectionModelChange={(newSelection) =>
            handleRowSelectionChange(newSelection)
          }
        />
      </Box>
      <CompanyFormModal
        open={open}
        handleClose={handleClose}
        rowId={rowId}
        isEdit
      />
    </Fragment>
  );
};

DataGrid.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.string.isRequired,
      companyName: PropTypes.string.isRequired,
      parentCompany: PropTypes.string.isRequired,
      industry: PropTypes.string.isRequired,
      shortCompany: PropTypes.string.isRequired,
      isActive: PropTypes.string.isRequired,
      setSelectedRows: PropTypes.func.isRequired,
    })
  ).isRequired,
  setSelectedRows: PropTypes.func,
};

export default DataGrid;
