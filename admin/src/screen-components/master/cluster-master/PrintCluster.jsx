import { Box, Divider } from "@mui/material";
import SearchFilters from "./SearchFilters";
import PrintGrid from "./PrintGrid";
import { useState } from "react";
import PrintAddModal from "./PrintAddModal";
import toast from "react-hot-toast";
import {
  deletePrintClusters,
  getClusterMaster,
} from "../../../api/masters/printCluster";
import { useApiMutation } from "../../../hooks/useApiMutation";

const PrintCluster = () => {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [clusterData, setClusterData] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const handleEditOpen = () => setAddModalOpen(true);
  const handleEditClose = () => setAddModalOpen(false);

  const { mutate, isPending } = useApiMutation(getClusterMaster, {
    onSuccess: (data) => {
      if (Array.isArray(data)) {
        setClusterData(data);
      } else {
        setClusterData([]);
        toast.error("Invalid data received");
      }
    },
  });

  const { mutate: deleteCluster } = useApiMutation(deletePrintClusters, {
    onSuccess: (response) => {
      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);
        setSelectedItems([]);
        setDeleteOpen(false);
      } else {
        toast.error(response.processStatus.message || "Delete failed");
      }
    },
  });

  const fetchClusterMaster = (text) => {
    mutate(text);
  };

  const deletePrintCluster = () => {
    deleteCluster(selectedItems);
  };

  return (
    <Box sx={{ mt: 0.5 }}>
      <SearchFilters
        handleOpen={handleEditOpen}
        handleSubmit={fetchClusterMaster}
        loading={isPending}
        deleteOpen={deleteOpen}
        setDeleteOpen={setDeleteOpen}
        onDelete={deletePrintCluster}
        isHideYesOrNo
      />
      <Divider sx={{ my: 1 }} />
      <PrintGrid
        loading={isPending}
        clusterData={clusterData}
        setSelectedItems={setSelectedItems}
        selectedItems={selectedItems}
      />
      <PrintAddModal
        open={addModalOpen}
        handleClose={handleEditClose}
        fromWhere="Add"
        row={null}
      />
    </Box>
  );
};

PrintCluster.propTypes = {};
export default PrintCluster;
