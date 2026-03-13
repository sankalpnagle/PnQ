import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Select,
  Stack,
} from "@mui/material";

// * third party imports
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import AddNewRow from "./AddNewRow";
import { getCountryIntegerCode } from "./getIntegerCountryCode";
import axiosInstance from "../../../axiosConfig";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import useExistingCluster from "../client-master/hook/useExistingCluster";
import ConfirmDialog from "../client-master/ConfirmDialog";
import MuiSelectRichOptions from "./CountrySelector";
import SelectorModal from "./SelectorModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import { Delete } from "@mui/icons-material";
import { useApiMutation } from "../../hooks/useApiMutation";
import {
  cbcpList,
  deletePublicationCBCP,
} from "../../api/clientmaster/printPublication";
import { snack } from "../../@core/providers/SnackProvider";
import { useApiQuery } from "../../hooks/useApiQuery";
import UniqueTracked from "./UniqueTracked";

const BasketCityPubPage = ({ row, setShowSyncWarning }) => {
  const [selectedPrintCluster, setSelectedPrintCluster] = useState("");
  const [highlightRows, setHighlightRows] = useState([]);
  const [pubFields, setPubFields] = useState({
    companies: [],
    cities: [],
    pubGroups: [],
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("IN");
  const [openGenerate, setOpenGenerate] = useState(false);
  const [showTopSelectMsg, setShowTopSelectMsg] = useState(false);

  const [city, setCity] = useState([]);

  const [selectionModal, setSelectionModal] = useState([]);

  const { data, loading: companyLoading } = useFetchMongoData(
    `common/companyList?clientId=${row?.clientId}`
  );
  const { data: cityData, loading: cityLoading } = useFetchMongoData(
    `/countryWiseCities?countryId=${getCountryIntegerCode(selectedCountry)}`
  );
  const { data: publicationGroupsData, loading: publicationLoading } =
    useFetchMongoData(`/cityWisePublications?cityIds=${city.join(",")}`);
  const { data: printClusterData } = useFetchMongoData(
    `clustersDDL?clusterType=print`
  );

  const { print } = useExistingCluster(row?.clientId);

  useLayoutEffect(() => {
    setSelectedPrintCluster(print);
  }, [print]);

  const companyArray = useMemo(
    () => data?.responseData?.data?.result || [],
    [data]
  );
  const cityArray = useMemo(
    () => cityData?.responseData?.data?.result || [],
    [cityData]
  );

  const publicationArray = useMemo(
    () => publicationGroupsData?.responseData?.data || [],
    [publicationGroupsData]
  );
  const printClusterArray = useMemo(
    () => printClusterData?.responseData?.data || [],
    [printClusterData]
  );

  const {
    data: tableData = [],
    isLoading: fetchLoading,
    refetch: refetchCBCPList,
    isSuccess,
  } = useApiQuery({
    key: "cbcpList",
    apiFn: cbcpList,
    params: row?.clientId,
    enabled: Boolean(row?.clientId),
    options: {
      staleTime: 0,
      cacheTime: 0, // optional, forces requery always
    },
    onError: () => snack.error("Something went wrong."),
  });

  useEffect(() => {
    // Only check once data is successfully fetched
    if (isSuccess && !fetchLoading && !fetchLoading) {
      if (!tableData?.length) {
        setShowTopSelectMsg(true);
      } else {
        setShowTopSelectMsg(false);
      }
    }
  }, [isSuccess, fetchLoading, tableData?.length]);

  const fetchClusterData = async () => {
    if (!selectedPrintCluster) return;
    try {
      const params = {
        clientId: row?.clientId,
        mediaType: "print",
        clusterId: selectedPrintCluster,
      };
      const response = await axiosInstance.get(`/clusterData`, { params });
      const clusterData = response.data.responseData.data || {};
      setPubFields({
        ...clusterData,
      });
    } catch (error) {
      toast.error("error");
    }
  };

  // * fetch cluster
  useEffect(() => {
    fetchClusterData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPrintCluster]);

  const columns = [
    { field: "clientId", headerName: "Client", width: 200 },
    { field: "companyName", headerName: "Company", width: 200 },
    { field: "cityName", headerName: "City", width: 200 },
    { field: "pubGroupName", headerName: "Publication Group", width: 200 },
    { field: "isActive", headerName: "Active", width: 200 },
  ];

  const rows = tableData.map((item, index) => ({
    id: index,
    clientId: item.clientId,
    clientName: item.clientName,
    companyId: item.companyId,
    companyName: item.companyName,
    cityId: item.cityId,
    cityName: item.cityName,
    pubGroupId: item.pubGroupId,
    pubGroupName: item.publicationName,
    isActive: item.isActive,
  }));

  const getRowClassName = (params) => {
    return highlightRows.some(
      (row) =>
        row.clientId === params.row.clientId &&
        row.companyId === params.row.companyName &&
        row.cityName === params.row.cityName &&
        row.pubGroupId === params.row.pubGroupId
    )
      ? "highlight-row"
      : "";
  };

  const handleSaveCluster = async (localCluster) => {
    try {
      const requestData = {
        clientId: row?.clientId,
        clientInfo: {
          printCluster: localCluster,
        },
      };
      const response = await axiosInstance.post(
        "/updateClientSettings",
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
      }
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleClusterChange = async (e) => {
    const localValue = e.target.value;

    handleSaveCluster(localValue);
    setSelectedPrintCluster(localValue);
  };

  // * refresh loader
  const [refreshLoading, setRefreshLoading] = useState(false);
  const handleConfirmRefresh = async () => {
    try {
      setRefreshLoading(true);
      const requestData = {
        clientId: row?.clientId,
        clusterId: selectedPrintCluster,
      };
      const response = await axiosInstance.post(`refreshCbcp`, requestData);
      if (response.data.processStatus.statusCode === 1) {
        setOpenDialog(false);
        toast.success(response.data.processStatus.message);
        fetchCBCPList();
      }
    } catch (error) {
      console.error(error.message);
    } finally {
      setRefreshLoading(false);
    }
  };

  const { mutate, isPending } = useApiMutation(deletePublicationCBCP, {
    onSuccess: () => {
      snack.success("Deleted successfully");
      setSelectionModal([]);
      refetchCBCPList();
    },
  });

  const handleDelete = () => {
    if (!selectionModal.length) return;

    // map selected ids → find their clientId
    const selectedItems = rows.filter((row) => selectionModal.includes(row.id));

    const deletePayload = selectedItems.map((item) => ({
      clientId: item.clientId,
      pubGroupId: item.pubGroupId,
      companyId: item.companyId,
      cityId: item.cityId,
    }));

    const payload = {
      data: deletePayload,
    };

    mutate(payload);
  };

  // extra grid actions
  const extraActions = [
    {
      label: "Delete",
      tooltip: "Delete Selected Items",
      icon: <Delete fontSize="small" />,
      onClick: () => handleDelete(),
      condition: !!selectionModal.length,
      disabled: isPending,
    },
  ];

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          mx: 2,
          p: 0.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction={"row"} gap={0.5}>
          <Select
            fullWidth
            displayEmpty
            inputProps={{ "aria-label": "Without label" }}
            sx={{ fontSize: "0.8em", width: 300, minWidth: 300 }}
            size="small"
            value={selectedPrintCluster}
            onChange={handleClusterChange}
          >
            <MenuItem value="" sx={{ fontSize: "0.8em" }}>
              <em>Cluster</em>
            </MenuItem>
            {printClusterArray.map((cluster) => (
              <MenuItem
                value={cluster.clusterId}
                key={cluster.clusterId}
                sx={{ fontSize: "0.8em" }}
              >
                {cluster.clusterName}
              </MenuItem>
            ))}
          </Select>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setOpenDialog(true)}
          >
            Refresh Cluster
          </Button>
        </Stack>
        <Stack direction={"row"} gap={0.5}>
          <Button onClick={refetchCBCPList} variant="outlined">
            Refresh Table
          </Button>

          <MuiSelectRichOptions
            selectedCountry={selectedCountry}
            setSelectedCountry={setSelectedCountry}
          />
        </Stack>
      </Paper>
      <Stack direction={"row"} gap={1} mt={1} px={2}>
        <AddNewRow
          cityOptions={cityArray}
          companyData={companyArray}
          publicationData={publicationArray}
          tableData={rows}
          clientId={row?.clientId}
          clientData={[]}
          setHighlightRows={setHighlightRows}
          fetchCbCp={refetchCBCPList}
          showTopSelectMsg={showTopSelectMsg}
          setShowTopSelectMsg={setShowTopSelectMsg}
          setShowSyncWarning={setShowSyncWarning}
        />
      </Stack>
      <UniqueTracked tableData={tableData} />
      <Grid
        container
        sx={{
          px: 2,
        }}
      >
        <Box sx={{ height: "80vh", width: "100%", mt: 1 }}>
          <BaseDataGrid
            rows={rows}
            columns={columns}
            slots={{ toolbar: BaseToolbar }}
            loading={fetchLoading}
            getRowClassName={getRowClassName}
            density="compact"
            checkboxSelection
            exportFilename={`basket-city-pub-${row?.clientId}`}
            onRowSelectionModelChange={(newSelection) => {
              setSelectionModal(newSelection);
            }}
            rowSelectionModel={selectionModal}
            slotProps={{
              toolbar: {
                extraActions,
              },
            }}
          />
        </Box>
      </Grid>
      <ConfirmDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        onConfirm={handleConfirmRefresh}
        loading={refreshLoading}
      />
      <SelectorModal
        open={openGenerate}
        setOpen={setOpenGenerate}
        cityData={cityArray}
        companyData={companyArray}
        publications={publicationArray}
        clientId={row?.clientId}
        clusterData={pubFields}
        fetchCBCP={refetchCBCPList}
        city={city}
        setCity={setCity}
        loading={companyLoading || cityLoading || publicationLoading}
      />
    </>
  );
};

BasketCityPubPage.propTypes = {
  row: PropTypes.shape({
    clientId: PropTypes.string,
    clientName: PropTypes.string,
  }).isRequired,
  setShowSyncWarning: PropTypes.func.isRequired,
};
export default BasketCityPubPage;
