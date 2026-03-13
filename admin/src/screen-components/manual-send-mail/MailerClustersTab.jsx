import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CategoryIcon from "@mui/icons-material/Category";
import SelectBox from "./SelectBox";
import { snack } from "../../@core/providers/SnackProvider";
import useClients from "./actions/useClients";
import {
  getClientWiseClusters,
  updateClientWiseMailerCluster,
} from "../../api/manualSendMail/mailerClusters";
import useDropdowns from "../../hooks/useDropdowns";
import {
  editionTypes as editionTypeOptions,
  pubTypesAll,
  publicationCategories,
} from "../../constants/dataArray";
import { demoClusters } from "./constants/demoClusters";
import ClusterAccordion from "./components/ClusterAccordion";
import EditClusterDialog from "./components/EditClusterDialog";
import ClusterBuilder from "./components/ClusterBuilder";
import { Tabs, Tab } from "@mui/material";
import ViewListIcon from "@mui/icons-material/ViewList";
import DashboardIcon from "@mui/icons-material/Dashboard";

const MailerClustersTab = () => {
  const { data: clientData, loading: clientLoading } = useClients();
  const { languageArray } = useDropdowns();
  const languageOptions = useMemo(
    () =>
      (languageArray || []).map((lang) => ({
        id: lang.id || lang.languageId || lang.code || lang.name,
        name: lang.name || lang.language || lang.code || lang.id,
      })),
    [languageArray]
  );
  const pubTypeOptions = useMemo(
    () => pubTypesAll.map((type) => ({ id: type, name: type })),
    []
  );
  const pubCategoryOptions = useMemo(
    () =>
      (publicationCategories || []).map((category) => ({
        id: category.id || category.value || category.title,
        name: category.title || category.name || category.id,
      })),
    []
  );
  const [clientDetails, setClientDetails] = useState({
    clientId: "",
    clientName: "",
  });
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("builder"); // "builder" or "list"
  const [editDialog, setEditDialog] = useState({
    open: false,
    type: null,
    divisionIndex: null,
    subIndex: null,
    initialData: null,
    saving: false,
  });

  useEffect(() => {
    let ignore = false;
    const fetchClusters = async () => {
      if (!clientDetails.clientId) {
        setClusters([]);
        return;
      }
      setLoading(true);
      try {
        const result = await getClientWiseClusters(clientDetails.clientId);
        console.log("result", result);
        if (!ignore) {
          setClusters(result || []);
        }
      } catch (error) {
        if (!ignore) {
          console.error("Failed to fetch mailer clusters", error);
          snack.error(
            error?.response?.data?.message ||
              error?.message ||
              "Unable to load clusters"
          );
          setClusters([]);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchClusters();
    return () => {
      ignore = true;
    };
  }, [clientDetails.clientId]);

  const filteredClusters = useMemo(() => {
    const source = clientDetails.clientId ? clusters || [] : demoClusters;
    const annotated = source.map((cluster, index) => ({
      ...cluster,
      __index: index,
    }));
    if (!searchTerm.trim()) return annotated;
    const needle = searchTerm.toLowerCase();
    return annotated.filter((cluster) => {
      const matchesDivision = cluster?.division?.toLowerCase().includes(needle);
      const matchesSubDivision = cluster?.subDivisions?.some((sub) =>
        [sub?.subDivision, sub?.companyId, sub?.companyName]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(needle))
      );
      return matchesDivision || matchesSubDivision;
    });
  }, [clusters, searchTerm, clientDetails.clientId]);

  const requireClientSelection = () => {
    if (!clientDetails.clientId) {
      snack.error("Select a client to edit clusters");
      return false;
    }
    return true;
  };

  const handleOpenDivisionEdit = (cluster) => {
    if (!requireClientSelection()) return;
    setEditDialog({
      open: true,
      type: "division",
      divisionIndex: cluster.__index,
      subIndex: null,
      initialData: cluster,
      saving: false,
    });
  };

  const handleOpenSubEdit = (cluster, subIndex) => {
    if (!requireClientSelection()) return;
    const division =
      clusters?.[cluster.__index] || demoClusters?.[cluster.__index];
    const subDivision = division?.subDivisions?.[subIndex];
    if (!subDivision) {
      snack.error("Sub division not found");
      return;
    }
    setEditDialog({
      open: true,
      type: "subDivision",
      divisionIndex: cluster.__index,
      subIndex,
      initialData: subDivision,
      saving: false,
    });
  };

  const handleCloseDialog = () =>
    setEditDialog({
      open: false,
      type: null,
      divisionIndex: null,
      subIndex: null,
      initialData: null,
      saving: false,
    });

  const sanitizeObject = (obj = {}) =>
    Object.fromEntries(
      Object.entries(obj).filter(([, value]) => value !== undefined)
    );

  const handleSaveDialog = async (updatedFields) => {
    const { type, divisionIndex, subIndex } = editDialog;
    if (
      divisionIndex == null ||
      !clientDetails.clientId ||
      !clusters?.[divisionIndex]
    ) {
      snack.error("Unable to update cluster");
      return;
    }

    const currentDivision = clusters[divisionIndex];
    const divisionClone = {
      ...currentDivision,
      subDivisions: currentDivision.subDivisions
        ? currentDivision.subDivisions.map((sub) => ({ ...sub }))
        : [],
    };

    let payloadDivision = null;

    if (type === "division") {
      Object.assign(divisionClone, updatedFields);
      payloadDivision = sanitizeObject({
        id: currentDivision.id,
        ...updatedFields,
      });
    } else if (type === "subDivision") {
      if (subIndex == null || !divisionClone.subDivisions[subIndex]) {
        snack.error("Sub division not found");
        return;
      }
      divisionClone.subDivisions[subIndex] = {
        ...divisionClone.subDivisions[subIndex],
        ...updatedFields,
      };
      const updatedSub = divisionClone.subDivisions[subIndex];
      payloadDivision = {
        id: currentDivision.id,
        subDivisions: [
          sanitizeObject({
            id: updatedSub.id,
            companyId: updatedSub.companyId,
            companyName: updatedSub.companyName,
            subDivision: updatedFields.subDivision,
            description: updatedFields.description,
            keywords: updatedFields.keywords,
            examples: updatedFields.examples,
            displayNavigation: updatedSub.displayNavigation,
          }),
        ],
      };
    }

    const sanitizedDivisionPayload = sanitizeObject(payloadDivision);

    setEditDialog((prev) => ({ ...prev, saving: true }));

    try {
      await updateClientWiseMailerCluster({
        clientId: clientDetails.clientId,
        divisions: [sanitizedDivisionPayload],
      });
      setClusters((prev) => {
        const next = [...prev];
        next[divisionIndex] = divisionClone;
        return next;
      });
      snack.success("Mailer cluster updated");
      handleCloseDialog();
    } catch (error) {
      snack.error(
        error?.response?.data?.message || "Failed to update mailer cluster"
      );
      setEditDialog((prev) => ({ ...prev, saving: false }));
    }
  };

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <CategoryIcon color="primary" />
          <Typography variant="h6" fontWeight={600}>
            Mailer Clusters
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Select a client to view the cluster divisions, associated companies,
          and publication preferences. Client selection is required to fetch
          data.
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "flex-start", sm: "center" }}
          mb={3}
        >
          <SelectBox
            clientDetails={clientDetails}
            setClientDetails={setClientDetails}
            clientLoading={clientLoading}
            clientData={clientData || []}
          />
          {viewMode === "list" && (
            <TextField
              size="small"
              label="Search division / company"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              disabled={!clientDetails.clientId}
              sx={{ width: 280 }}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
                ),
              }}
            />
          )}
          <Tabs
            value={viewMode}
            onChange={(e, newValue) => setViewMode(newValue)}
            sx={{ ml: "auto" }}
          >
            <Tab
              icon={<DashboardIcon />}
              iconPosition="start"
              label="Builder"
              value="builder"
            />
            <Tab
              icon={<ViewListIcon />}
              iconPosition="start"
              label="List View"
              value="list"
            />
          </Tabs>
        </Stack>
        {!clientDetails.clientId ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            {viewMode === "builder"
              ? "Select a client to start building clusters"
              : "Showing demo data. Select a client to fetch live clusters from the job server."}
          </Alert>
        ) : null}

        {viewMode === "builder" ? (
          <ClusterBuilder
            clientId={clientDetails.clientId}
            onSave={handleSaveDialog}
          />
        ) : (
          <>
            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress />
              </Box>
            ) : !filteredClusters.length ? (
              <Box
                sx={{
                  py: 6,
                  textAlign: "center",
                  color: "text.secondary",
                  border: "1px dashed",
                  borderColor: "divider",
                  borderRadius: 2,
                }}
              >
                <Typography variant="subtitle1" fontWeight={600}>
                  No clusters found
                </Typography>
                <Typography variant="body2">
                  Try adjusting the search keywords or refreshing the data.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2}>
                {filteredClusters.map((cluster, idx) => (
                  <ClusterAccordion
                    key={`${cluster.division}-${idx}`}
                    cluster={cluster}
                    index={idx}
                    onEditDivision={handleOpenDivisionEdit}
                    onEditSubDivision={handleOpenSubEdit}
                  />
                ))}
              </Stack>
            )}
          </>
        )}
      </Paper>
      <EditClusterDialog
        open={editDialog.open}
        type={editDialog.type}
        initialData={editDialog.initialData}
        saving={editDialog.saving}
        onClose={handleCloseDialog}
        onSubmit={handleSaveDialog}
        languageOptions={languageOptions}
        editionOptions={editionTypeOptions}
        pubTypeOptions={pubTypeOptions}
        pubCategoryOptions={pubCategoryOptions}
      />
    </Stack>
  );
};

MailerClustersTab.propTypes = {};

export default MailerClustersTab;
