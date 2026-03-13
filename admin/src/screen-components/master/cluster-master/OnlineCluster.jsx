import { Box, Divider } from "@mui/material";
import SearchFilters from "./SearchFilters";
import OnlineGrid from "./OnlineGrid";
import { useState } from "react";
import OnlineAddModal from "./OnlineAddModal";
import toast from "react-hot-toast";
import {
  deleteOnlineClusters,
  getOnlineClusterMaster,
} from "../../../api/masters/onlineCluster";

const OnlineCluster = () => {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clusterData, setClusterData] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const handleEditOpen = () => setAddModalOpen(true);
  const handleEditClose = () => setAddModalOpen(false);

  const fetchClusterMaster = async (text) => {
    try {
      setLoading(true);
      const data = await getOnlineClusterMaster(text);
      if (Array.isArray(data)) {
        setClusterData(data);
      } else {
        toast(data);
        setClusterData([]);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const deleteOnlineCluster = async () => {
    try {
      const response = await deleteOnlineClusters(selectedItems);
      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);
        setSelectedItems([]);
        setDeleteOpen(false);
        fetchClusterMaster();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  return (
    <Box sx={{ mt: 0.5 }}>
      <SearchFilters
        handleOpen={handleEditOpen}
        loading={loading}
        handleSubmit={fetchClusterMaster}
        onDelete={deleteOnlineCluster}
        deleteOpen={deleteOpen}
        setDeleteOpen={setDeleteOpen}
        isHideYesOrNo
      />
      <Divider sx={{ my: 1 }} />
      <OnlineGrid
        clusterData={clusterData}
        loading={loading}
        setSelectedItems={setSelectedItems}
        selectedItems={selectedItems}
      />
      <OnlineAddModal
        open={addModalOpen}
        handleClose={handleEditClose}
        fromWhere={"Add"}
        row={null}
      />
    </Box>
  );
};

OnlineCluster.propTypes = {};
export default OnlineCluster;
