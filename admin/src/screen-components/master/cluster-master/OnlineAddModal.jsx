import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Button,
  Checkbox,
  ListItemText,
  TextField,
  ListItem,
  ListItemIcon,
  CircularProgress,
  Divider,
} from "@mui/material";
import { useEffect, useState } from "react";
import { FixedSizeList } from "react-window";
import toast from "react-hot-toast";
import XLSXUpload from "./XLSXUpload";
import {
  createCluster,
  getClusterDetails,
  updateOnlineCluster,
} from "../../../api/masters/onlineCluster";
import useDropdowns from "../../../hooks/useDropdowns";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";

const OnlineAddModal = ({ open, handleClose, row, fromWhere }) => {
  const { onlinePublicationArray = [] } = useDropdowns();

  const [clusterName, setClusterName] = useState("");
  const [selectedPublications, setSelectedPublications] = useState([]);
  const [searchText, setSearchText] = useState("");

  // * add update states
  const [initialState, setInitialState] = useState(null);

  const fetchOnlineClusterDetails = async () => {
    try {
      const localState = await getClusterDetails("online", row?.clusterId);
      setInitialState(localState);
      setClusterName(localState.clusterName);

      const localPublicationIds =
        localState.publicationList?.map((i) => ({
          publicationId: i.id,
          publicationName: i.publicationName,
        })) || [];

      setSelectedPublications(localPublicationIds);
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  useEffect(() => {
    if (fromWhere === "Edit" && row?.clusterId) {
      fetchOnlineClusterDetails();
    }
  }, [fromWhere, row?.clusterId]);

  // * add update states
  const [loading, setLoading] = useState(false);

  // Toggle selected items
  const handleToggle = (publication) => {
    const currentIndex = selectedPublications.findIndex(
      (selected) => selected.publicationId === publication.publicationId
    );
    const newSelected = [...selectedPublications];

    if (currentIndex === -1) {
      newSelected.push({
        publicationId: publication.publicationId,
        publicationName: publication.publicationName,
      });
    } else {
      newSelected.splice(currentIndex, 1);
    }

    setSelectedPublications(newSelected);
  };

  // * add new cluster
  const handleAddCluster = async () => {
    try {
      setLoading(true);
      if (!clusterName) {
        toast("Cluster name is required");
        return;
      }
      if (selectedPublications.length === 0) {
        toast("Please select at least one publication");
        return;
      }
      const response = await createCluster(
        "online",
        clusterName,
        selectedPublications
      );

      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);
        setClusterName("");
        setSearchText("");
        setSelectedPublications([]);
        handleClose();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // * update cluster
  const handleUpdateCluster = async () => {
    try {
      setLoading(true);
      const response = await updateOnlineCluster({
        clusterId: row?.clusterId,
        clusterName,
        initialState,
        selectedPublications,
      });

      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);
        fetchOnlineClusterDetails(); // Refresh updated data
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const search = searchText.toLowerCase();
  const selectedIds = new Set(selectedPublications.map((p) => p.publicationId));

  const filteredData = onlinePublicationArray
    .filter((item) => item.publicationName.toLowerCase().includes(search))
    .sort((a, b) => {
      const aSelected = selectedIds.has(a.publicationId);
      const bSelected = selectedIds.has(b.publicationId);

      return Number(bSelected) - Number(aSelected);
    });

  const renderRow = ({ index, style }) => {
    const item = filteredData[index];
    const labelId = `checkbox-list-label-${item.publicationId}`;

    return (
      <ListItem
        key={item.publicationId}
        role={undefined}
        dense
        button
        onClick={() => handleToggle(item)}
        style={style}
      >
        <ListItemIcon>
          <Checkbox
            edge="start"
            checked={selectedPublications.some(
              (selected) => selected.publicationId === item.publicationId
            )}
            tabIndex={-1}
            disableRipple
            inputProps={{ "aria-labelledby": labelId }}
          />
        </ListItemIcon>
        <ListItemText id={labelId} primary={item.publicationName} />
      </ListItem>
    );
  };

  return (
    <BaseSlideModal open={open} onClose={handleClose} size="xs" height={"89vh"}>
      <Typography
        id="modal-title"
        variant="h6"
        component="h2"
        mb={2}
        fontSize={"1em"}
      >
        Add Online Cluster
      </Typography>
      {fromWhere === "Add" && (
        <XLSXUpload
          setSelectedPublications={setSelectedPublications}
          clusterType={"online"}
          setSelectedCities={() => {}}
          setSelectedPrintPublications={() => {}}
        />
      )}

      <TextField
        size="small"
        fullWidth
        placeholder="Cluster Name"
        value={clusterName}
        onChange={(e) => setClusterName(e.target.value)}
        sx={{ my: 0.5 }}
        required
      />

      {/* Multi-select List */}
      <Box
        sx={{
          border: "1px solid #ddd",
          borderRadius: 1,
          height: 400,
          // overflow: "auto",
        }}
      >
        <TextField
          size="small"
          placeholder="Search Publications"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          fullWidth
          sx={{ mb: 2, p: 1 }}
        />
        <Box display="flex" alignItems="center" justifyContent="center">
          <FixedSizeList
            height={320}
            width={360}
            itemSize={46}
            itemCount={filteredData.length}
          >
            {renderRow}
          </FixedSizeList>
        </Box>
      </Box>
      <Divider sx={{ my: 1 }} />
      {/* Action Buttons */}
      <Box mt={2} display="flex" justifyContent="flex-end">
        <Button
          onClick={handleClose}
          color="primary"
          size="small"
          variant="outlined"
          sx={{ mr: 0.5 }}
        >
          Close
        </Button>
        <Button
          size="small"
          variant={loading ? "outlined" : "contained"}
          onClick={fromWhere === "Add" ? handleAddCluster : handleUpdateCluster}
          sx={{ display: "flex", gap: 1 }}
        >
          {loading && <CircularProgress size={"1em"} />}
          {fromWhere === "Add" ? "Save" : "Update"}
        </Button>
      </Box>
    </BaseSlideModal>
  );
};

OnlineAddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.object,
  fromWhere: PropTypes.string,
};

export default OnlineAddModal;
