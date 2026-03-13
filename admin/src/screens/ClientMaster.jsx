import { Box } from "@mui/material";
import { useState } from "react";
import SearchFilters from "../screen-components/client-master/SearchFilters";
import ClientMasterGrid from "../screen-components/client-master/ClientMasterGrid";
import EditAddModal from "../screen-components/client-master/EditAddModal";

const ClientMaster = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectionModal, setSelectionModal] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);

  // Edit modal state (shared between grid + add flow)
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);

  const handleEditClient = (row) => {
    setEditRow(row);
    setEditOpen(true);
  };

  const handleEditClose = () => {
    setEditOpen(false);
    setEditRow(null);
  };

  return (
    <Box sx={{ px: 1 }}>
      <SearchFilters
        loading={loading}
        setLoading={setLoading}
        setData={setData}
        setSelectionModal={setSelectionModal}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        onEditClient={handleEditClient}
      />

      <ClientMasterGrid
        loading={loading}
        data={data}
        setSelectionModal={setSelectionModal}
        selectionModal={selectionModal}
        setSelectedItems={setSelectedItems}
        onEditClient={handleEditClient}
      />

      <EditAddModal open={editOpen} onClose={handleEditClose} row={editRow} />
    </Box>
  );
};

export default ClientMaster;
