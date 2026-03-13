/* eslint-disable react-hooks/exhaustive-deps */
import { Fragment, useEffect, useLayoutEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import PropTypes from "prop-types";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import useExistingCluster from "./hook/useExistingCluster";
import { LuRefreshCw } from "react-icons/lu";
import ConfirmDialog from "./ConfirmDialog";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import {
  addNewPublications,
  fetchClusters,
  getOnlinePublications,
  refreshOnlineCluster,
  removeOnlinePublications,
  updateCluster,
} from "../../api/clientmaster/onlinePublications";
import useDropdowns from "../../hooks/useDropdowns";
import { snack } from "../../@core/providers/SnackProvider";

const CommonGrid = ({ clientId, setSelectedMainTab, setShowSyncWarning }) => {
  const [selectedCluster, setSelectedCluster] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectionModal, setSelectionModal] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [refreshLoader, setRefreshLoader] = useState(false);

  const { data: onlineClusters } = useFetchMongoData(
    `clustersDDL?clusterType=online`
  );
  const { online } = useExistingCluster(clientId);

  const { onlinePublicationArray: onlinePublicationListArray } = useDropdowns();

  const onlineClusterListArray = onlineClusters?.responseData?.data || [];

  const [tableData, setTableData] = useState([]);

  useLayoutEffect(() => {
    setSelectedCluster(online);
  }, [online]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await getOnlinePublications(clientId);
      setTableData(response || []);
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const rows = tableData.map((item, index) => ({
    id: index,
    ...item,
  }));

  const columns = [
    { field: "publicationName", headerName: "Publication Name", width: 200 },
  ];

  const handleSelectionChange = (newSelection) => {
    setSelectionModal(newSelection);
    const selectedRowsData = rows.filter((row) =>
      newSelection.includes(row.id)
    );

    setSelectedRows(selectedRowsData);
  };

  const addNewPublication = async () => {
    try {
      setAddLoading(true);
      const publicationNames = onlinePublicationListArray
        .filter((i) => selectedItems.includes(i.publicationId))
        .map((i) => i.publicationName);

      const requestData = {
        clientId,
        publications: publicationNames,
      };
      const response = await addNewPublications(requestData);
      if (response.apiStatus.statusCode === 1) {
        snack.success(response.processStatus.message);
        setSelectedItems([]);
        fetchData();
        setShowSyncWarning(true);
      } else {
        snack.error(`Something went wrong.`);
      }
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteOpen = () => setDeleteOpen((prev) => !prev);
  const handleDeleteClose = () => setDeleteOpen(false);

  const handleDelete = async () => {
    try {
      const params = {
        clientId,
        pubNames: selectedRows.map((i) => i.publicationName),
      };
      const response = await removeOnlinePublications(params);
      if (response.statusCode === 1) {
        snack.success(response.message);
        setSelectedRows([]);
        setSelectionModal([]);
        fetchData();
        handleDeleteClose();
        setShowSyncWarning(true);
      } else {
        snack.error(`Something went wrong.`);
      }
    } catch (error) {
      snack.error("Something went wrong.");
    }
  };

  const handleSaveCluster = async (localCluster) => {
    try {
      const requestData = {
        clientId,
        clientInfo: {
          onlineCluster: localCluster,
        },
      };
      const response = await updateCluster(requestData);
      if (response.statusCode === 1) {
        snack.success(response.message);
        fetchData();
        setShowSyncWarning(true);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleClusterChange = async (e) => {
    const localValue = e.target.value;

    handleSaveCluster(localValue);
    setSelectedCluster(localValue);
  };

  const handleOnConfirm = async () => {
    try {
      if (!selectedCluster) return;
      setRefreshLoader(true);

      const requestData = {
        clientId,
        clusterId: selectedCluster,
      };
      const response = await refreshOnlineCluster(requestData);
      if (response.statusCode === 1) {
        snack.success(response.message);
        setConfirmDialog(false);
        setShowSyncWarning(true);
      }
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setRefreshLoader(false);
    }
  };

  return (
    <Fragment>
      <Divider sx={{ my: 1 }} />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <Typography
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
          component={"div"}
        >
          <Select
            fullWidth
            displayEmpty
            inputProps={{ "aria-label": "Without label" }}
            sx={{ fontSize: "0.8em", width: 300, minWidth: 300 }}
            value={selectedCluster}
            onChange={handleClusterChange}
            size="small"
          >
            <MenuItem value="" sx={{ fontSize: "0.8em" }}>
              <em>Cluster</em>
            </MenuItem>
            {onlineClusterListArray.map((cluster) => (
              <MenuItem
                value={cluster.clusterId}
                key={cluster.clusterId}
                sx={{ fontSize: "0.8em" }}
              >
                {cluster.clusterName}
              </MenuItem>
            ))}
          </Select>
          <CustomMultiSelect
            options={onlinePublicationListArray}
            dropdownToggleWidth={300}
            dropdownWidth={300}
            keyId="publicationId"
            keyName="publicationName"
            title="Publication"
            selectedItems={selectedItems}
            setSelectedItems={setSelectedItems}
            height={35}
          />
        </Typography>

        <Typography
          component={"div"}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <Button
            startIcon={<LuRefreshCw />}
            onClick={fetchData}
            variant="outlined"
          >
            Refresh Table
          </Button>
          <Button onClick={() => setConfirmDialog(true)} variant="outlined">
            Reset Cluster
          </Button>

          <Button
            variant={addLoading ? "outlined" : "contained"}
            size="small"
            onClick={addNewPublication}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {addLoading && <CircularProgress size={"1em"} />}
            Add
          </Button>

          <Button
            variant="outlined"
            size="small"
            color="error"
            onClick={handleDeleteOpen}
          >
            Delete
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setSelectedMainTab("Print Publications")}
          >
            Next
          </Button>
        </Typography>
      </Box>
      <Divider sx={{ my: 1 }} />
      <Box sx={{ height: "80vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          checkboxSelection
          density="compact"
          loading={loading}
          exportFilename={`online-publication-${clientId}`}
          onRowSelectionModelChange={handleSelectionChange}
          rowSelectionModel={selectionModal}
          slots={{ toolbar: BaseToolbar }}
        />
      </Box>
      <DeleteConfirmationDialog
        onClose={handleDeleteClose}
        open={deleteOpen}
        onDelete={handleDelete}
      />
      <ConfirmDialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
        onConfirm={handleOnConfirm}
        loading={refreshLoader}
      />
    </Fragment>
  );
};

CommonGrid.propTypes = {
  clientId: PropTypes.string.isRequired,
  setSelectedMainTab: PropTypes.func,
  setShowSyncWarning: PropTypes.func.isRequired,
};

export default CommonGrid;
