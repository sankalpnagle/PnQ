/* eslint-disable react-hooks/exhaustive-deps */
import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Button,
  TextField,
  CircularProgress,
  Divider,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import XLSXUpload from "./XLSXUpload";
import {
  createPrintCluster,
  fetchClusterData,
  handleUpdateCluster,
} from "../../../api/masters/printCluster";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import PrintCityPubGrid from "./print-cluster/PrintCityPubGrid";
import YesOrNo from "../../../@core/YesOrNo";
import {
  top10Cities,
  top10NcrPlusExtraCities,
  top10PlusNCR,
} from "../../../constants/dataArray";
import useDropdowns from "../../../hooks/useDropdowns";

const demoCityOptions = [
  { label: "Top 10", value: "top10Cities" },
  { label: "Top 10 + NCR", value: "top10PlusNCR" },
  { label: "Top 10 + NCR + Extra Cities", value: "top10NcrPlusExtraCities" },
];

const PrintAddModal = ({ open, handleClose, row, fromWhere }) => {
  const [clusterName, setClusterName] = useState("");
  const [selectedPublications, setSelectedPublications] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTopCities, setSelectedTopCities] = useState(null);
  const [clusterData, setClusterData] = useState([]);
  const [printClusterData, setPrintClusterData] = useState([]);

  // * add update states
  const [initialState, setInitialState] = useState(null);

  const { cityArray = [] } = useDropdowns();

  const clusterId = row?.clusterId;

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchClusterData(clusterId);
        setClusterName(data.clusterName);
        setClusterData(data.publicationList || []);
      } catch (error) {
        toast.error("Something went wrong.");
      }
    };

    if (fromWhere === "Edit" && clusterId && open) {
      loadData();
    }
  }, [fromWhere, clusterId, open]);

  const handleAddPrintClusters = async (
    selectedCities,
    selectedPublications,
    isDataReady,
    mappedData
  ) => {
    try {
      setLoading(true);
      if (!clusterName) {
        toast("Cluster name is required");
        return;
      }

      const response = await createPrintCluster({
        clusterName,
        selectedCities,
        selectedPublications,
        isDataReady,
        mappedData,
      });

      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);

        setSelectedPublications([]);
        setSelectedCities([]);
        setClusterName("");
        handleClose();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const response = await handleUpdateCluster({
        clusterId: row?.clusterId,
        clusterName,
        initialState,
        selectedCities,
        selectedPublications,
      });

      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);

        const data = await fetchClusterData(row?.clusterId);
        setInitialState(data.initialState);
        setClusterName(data.clusterName);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // * handle close all
  const handleCloseAll = () => {
    handleClose();
    setClusterName("");
    setInitialState(null);
    setSelectedCities([]);
  };

  // props for children
  const initialData = {
    clusterId,
    clusterName,
    initialState,
    setClusterName,
    setClusterData,
    fromWhere,
  };

  // checking for is top cities selected or not
  const cityGroups = useMemo(
    () => ({
      top10Cities,
      top10PlusNCR,
      top10NcrPlusExtraCities,
    }),
    [top10Cities, top10PlusNCR, top10NcrPlusExtraCities]
  );
  useEffect(() => {
    if (selectedTopCities && selectedCities !== null) {
      const selectedCityNames = cityGroups[selectedTopCities];
      const preparedData = selectedCityNames.map((cityName) => {
        const city = cityArray.find(
          (c) => c.cityName.toLowerCase() === cityName.toLowerCase()
        );
        return {
          cityId: city?.cityId || null,
          cityName: city?.cityName || cityName,
          publicationGroups: [],
        };
      });

      setPrintClusterData(preparedData);
    }
  }, [selectedTopCities, selectedCities, cityArray, cityGroups]);

  return (
    <BaseSlideModal open={open} onClose={handleCloseAll} height={"92vh"}>
      <Typography
        id="modal-title"
        variant="h6"
        component="h2"
        mb={1}
        fontSize={"1em"}
      >
        {fromWhere} Print Cluster
      </Typography>
      {fromWhere === "Add" && (
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <XLSXUpload
            setSelectedPublications={() => {}}
            clusterType={"print"}
            printClusterData={printClusterData}
            setPrintClusterData={setPrintClusterData}
          />
          <Typography component={"div"}>Or</Typography>
          <YesOrNo
            placeholder="Top Cities"
            width="100%"
            isYN
            keyId="value"
            keyName="label"
            mapValue={demoCityOptions}
            value={selectedTopCities}
            setValue={setSelectedTopCities}
          />
        </Box>
      )}
      <TextField
        size="small"
        fullWidth
        placeholder="Cluster Name"
        value={clusterName}
        onChange={(e) => setClusterName(e.target.value)}
        sx={{ my: 0.5 }}
      />
      <PrintCityPubGrid
        clusterData={clusterData}
        initialData={initialData}
        handleAddPrintClusters={handleAddPrintClusters}
      />

      <Divider sx={{ my: 1 }} />
      {/* Action Buttons */}
      <Box mt={2} display="flex" justifyContent="flex-end">
        <Button
          onClick={handleCloseAll}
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
          onClick={() =>
            fromWhere === "Add"
              ? handleAddPrintClusters([], [], true, printClusterData)
              : handleUpdate()
          }
          sx={{ display: "flex", gap: 1 }}
        >
          {loading && <CircularProgress size={"1em"} />}
          {fromWhere === "Add" ? "Save" : "Update"}
        </Button>
      </Box>
    </BaseSlideModal>
  );
};

PrintAddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.object,
  fromWhere: PropTypes.string,
};

export default PrintAddModal;
