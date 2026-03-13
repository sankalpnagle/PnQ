import PropTypes from "prop-types";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { FixedSizeList } from "react-window";
import { useEffect, useMemo, useState } from "react";
import useDropdowns from "../../../../hooks/useDropdowns";
import { getSelectedPublications } from "./getSelectedPublications";
import {
  fetchCityWisePublications,
  fetchClusterData,
  handleUpdateCluster,
} from "../../../../api/masters/printCluster";
import toast from "react-hot-toast";
import { useApiQuery } from "../../../../hooks/useApiQuery";
import BaseMultiSelect from "../../../../@core/MUI-Core/BaseMultiSelect";
// import MuiSelectRichOptions from "../../../basketCityPub-components/CountrySelector";

const PrintPublicationModal = ({
  open,
  onClose = () => {},
  selectedRow,
  clusterData,
  initialData,
  handleAddPrintClusters,
}) => {
  const { languageArray } = useDropdowns();
  const [searchPublications, setSearchPublications] = useState("");
  const [filteredPublications, setFilteredPublications] = useState([]);
  const [selectedPublicationGroups, setSelectedPublicationGroups] = useState(
    []
  );
  const [loading, setLoading] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  // const [selectedCountry, setSelectedCountry] = useState("IN");

  // fetch city wise publications
  const { data, isLoading } = useApiQuery({
    key: "cityWisePublications",
    apiFn: fetchCityWisePublications,
    params: selectedRow?.cityId,
    enabled: !!selectedRow?.cityId,
  });

  const uniqueGroups = useMemo(() => {
    if (!data) return [];
    const seen = new Set();
    return data
      .filter((item) => {
        if (seen.has(item.pubGroupID)) return false;

        if (
          selectedLanguages.length > 0 &&
          !selectedLanguages.includes(item.languageCode)
        ) {
          return false;
        }

        seen.add(item.pubGroupID);
        return true;
      })
      .map((item) => ({
        pubGroupId: item.pubGroupID,
        pubGroupName: item.pubGroupName,
      }));
  }, [data, selectedLanguages]);

  useEffect(() => {
    const filtered = uniqueGroups
      .filter((pub) =>
        pub.pubGroupName
          ?.toLowerCase()
          .includes(searchPublications.toLowerCase())
      )
      .sort((a, b) => {
        const aSelected = selectedPublicationGroups.includes(a.pubGroupId);
        const bSelected = selectedPublicationGroups.includes(b.pubGroupId);
        return aSelected === bSelected ? 0 : aSelected ? -1 : 1;
      });

    setFilteredPublications(filtered);
  }, [searchPublications, uniqueGroups, selectedPublicationGroups]);

  // setting up the selected pub
  useEffect(() => {
    const selectedPublications = getSelectedPublications(
      clusterData,
      selectedRow?.cityId,
      true
    );
    setSelectedPublicationGroups(selectedPublications || []);
  }, [selectedRow]);

  const handleTogglePublication = (item) => {
    setSelectedPublicationGroups((prev) => {
      const isSelected = prev.includes(item.pubGroupId);

      if (isSelected) {
        // Remove ID
        return prev.filter((id) => id !== item.pubGroupId);
      } else {
        // Add ID
        return [...prev, item.pubGroupId];
      }
    });
  };

  const selectedCities = [
    {
      cityId: selectedRow?.cityId,
      cityName: selectedRow?.cityName,
    },
  ];

  // Create full publication group objects (id + name)
  const selectedPublications = filteredPublications
    .filter((pub) => selectedPublicationGroups.includes(pub.pubGroupId))
    .map((pub) => ({
      pubGroupId: pub.pubGroupId,
      pubGroupName: pub.pubGroupName,
    }));

  const handleAdd = async () => {
    try {
      setLoading(true);

      const response = await handleUpdateCluster({
        clusterId: initialData?.clusterId,
        clusterName: initialData?.clusterName,
        initialState: initialData,
        selectedCities,
        selectedPublications,
      });

      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message);
        const data = await fetchClusterData(initialData?.clusterId);
        initialData?.setClusterName(data.clusterName);
        initialData?.setClusterData(data.publicationList || []);
        onClose();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = async () => {
    await handleAddPrintClusters(
      selectedCities,
      selectedPublications,
      false,
      []
    );
  };

  const handleChange = (event) => {
    const {
      target: { value },
    } = event;
    setSelectedLanguages(typeof value === "string" ? value.split(",") : value);
  };

  const renderRow = (data, handleToggle, selectedItems, id, name) => {
    const Row = ({ index, style }) => {
      const item = data[index];
      const labelId = `checkbox-list-label-${item[id]}`;

      return (
        <ListItem
          key={item[id]}
          dense
          button
          onClick={() => handleToggle(item)}
          style={style}
        >
          <ListItemIcon>
            <Checkbox
              edge="start"
              checked={selectedItems.includes(item[id])}
              tabIndex={-1}
              disableRipple
              inputProps={{ "aria-labelledby": labelId }}
            />
          </ListItemIcon>
          <ListItemText id={labelId} primary={item[name]} />
        </ListItem>
      );
    };

    Row.displayName = "PublicationRow";
    return Row;
  };

  return (
    <BaseSlideModal open={open} onClose={onClose}>
      {/* header */}
      <Box className="flex-box" justifyContent="space-between" mb={1}>
        <Typography variant="h1" fontSize={"1.2em"}>
          Select Publication Groups
        </Typography>
        {/* <Stack direction={"row"} gap={1}> */}
        {/* <MuiSelectRichOptions
            selectedCountry={selectedCountry}
            setSelectedCountry={setSelectedCountry}
          /> */}
        <BaseMultiSelect
          label="Select Languages"
          identities={{ id: "id", value: "name" }}
          mapList={languageArray}
          onChange={handleChange}
          value={selectedLanguages}
          width={250}
        />
        {/* </Stack> */}
      </Box>
      <Box
        sx={{
          border: "1px solid #ddd",
          borderRadius: 1,
          p: 2,
        }}
      >
        <TextField
          size="small"
          placeholder="Search Publication Groups"
          value={searchPublications}
          onChange={(e) => setSearchPublications(e.target.value)}
          fullWidth
          sx={{ mb: 2 }}
        />
        {/* select all  */}
        <Stack direction={"row"} justifyContent={"space-between"} mb={1}>
          <Button
            onClick={() =>
              setSelectedPublicationGroups(() => {
                return filteredPublications.map((i) => i.pubGroupId);
              })
            }
          >
            All
          </Button>
          <Button onClick={() => setSelectedPublicationGroups([])}>
            Clear
          </Button>
        </Stack>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <FixedSizeList
            height={400}
            itemSize={46}
            itemCount={filteredPublications.length}
          >
            {renderRow(
              filteredPublications,
              handleTogglePublication,
              selectedPublicationGroups,
              "pubGroupId",
              "pubGroupName"
            )}
          </FixedSizeList>
        )}
      </Box>
      {/* actions */}
      <Box
        sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 0.5 }}
      >
        <Button size="small" variant="outlined" onClick={onClose}>
          Close
        </Button>
        <Button
          size="small"
          variant="outlined"
          disabled={loading}
          onClick={initialData?.fromWhere === "Add" ? handleInsert : handleAdd}
        >
          Add
        </Button>
      </Box>
    </BaseSlideModal>
  );
};

PrintPublicationModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  selectedRow: PropTypes.object,
  clusterData: PropTypes.array,
  initialData: PropTypes.object,
  handleAddPrintClusters: PropTypes.func,
};

export default PrintPublicationModal;
