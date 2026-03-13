/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, CircularProgress, keyframes, Stack } from "@mui/material";
import Typography from "@mui/material/Typography";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import { snack } from "../../@core/providers/SnackProvider";
import TopCities from "./TopCities";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import { cityGroups } from "../../constants/dataArray";
import { addNewCbcp } from "../../api/clientmaster/printPublication";
import { Clear } from "@mui/icons-material";

export default function AddNewRow({
  cityOptions,
  companyData,
  publicationData,
  tableData = [],
  clientId,
  clientData,
  setHighlightRows,
  setTableData,
  fetchCbCp,
  showTopSelectMsg,
  setShowTopSelectMsg,
  setShowSyncWarning,
}) {
  const [companies, setCompanies] = useState([]);
  const [city, setCity] = useState([]);
  const [publicationGroups, setPublicationGroups] = useState([]);
  const [addLoading, setAddLoading] = useState(false);
  const [selectedCityGroup, setSelectedCityGroup] = useState("");

  useEffect(() => {
    if (showTopSelectMsg) {
      setSelectedCityGroup("Top 14 Cities");
    }
  }, [showTopSelectMsg]);

  useEffect(() => {
    if (showTopSelectMsg && selectedCityGroup) {
      const group = cityGroups.find((g) => g.header === selectedCityGroup);
      const cityIds = group
        ? Array.from(new Set(group.cities.map((c) => c.cityId)))
        : [];
      setCity(cityIds);
    }
  }, [showTopSelectMsg, selectedCityGroup]);

  useEffect(() => {
    if (!showTopSelectMsg && selectedCityGroup) {
      const group = cityGroups.find((g) => g.header === selectedCityGroup);
      const cityIds = group
        ? Array.from(new Set(group.cities.map((c) => c.cityId)))
        : [];
      setCity(cityIds);
    }
  }, [showTopSelectMsg, selectedCityGroup]);

  // by default all companies should be selected
  useEffect(() => {
    const ids = companyData.map((c) => c.companyId);
    setCompanies(ids);
  }, []);

  // logic to show selected group if it matches with
  const { data: publicationGroupsData } = useFetchMongoData(
    `/cityWisePublications?cityIds=${city.join(",")}`
  );

  const publicationArray = useMemo(
    () => publicationGroupsData?.responseData?.data || [],
    [publicationGroupsData]
  );

  useEffect(() => {
    if (publicationArray && publicationArray.length > 0) {
      const allPubIds = publicationArray.map((pub) => pub.pubGroupId);
      setPublicationGroups(allPubIds);
    }
  }, [publicationArray]);

  const handleAddNewRows = useCallback(async () => {
    if (!companies.length) {
      snack.warning("Please select the companies");
      return;
    }
    setAddLoading(true);
    const clientName = clientData.find(
      (i) => i.clientId === clientId
    )?.clientname;

    // Extract selected company names
    const selectedCompanyNames = companies.map((companyId) => {
      const company = companyData.find((item) => item.companyId === companyId);
      return company ? company.companyName : "";
    });

    // Extract selected city names
    const selectedCityNames = city.map((cityId) => {
      const city = cityOptions.find((item) => item.cityId === cityId);
      return city ? city.cityName : "";
    });

    // Extract selected publication group names
    const selectedPublicationGroupNames = publicationGroups.map((groupId) => {
      const group = publicationData.find((item) => item.pubGroupId === groupId);
      return group ? group.pubGroupName : "";
    });

    // Check for existing rows in tableData
    const existingRows = tableData.filter(
      (row) =>
        selectedCompanyNames.includes(row.companyName) &&
        selectedCityNames.includes(row.cityName) &&
        selectedPublicationGroupNames.includes(row.pubGroupName)
    );

    const matchedRows = [];

    selectedCompanyNames.forEach((companyName) => {
      selectedCityNames.forEach((cityName) => {
        selectedPublicationGroupNames.forEach((publicationName) => {
          matchedRows.push({
            clientName: clientName,
            companyName: companyName,
            cityName: cityName,
            publicationName: publicationName,
          });
        });
      });
    });

    const dataToSendFiltered = [];

    companies.forEach((companyId) => {
      city.forEach((cityId) => {
        publicationGroups.forEach((publicationId) => {
          // Check if this combination is in existingRows
          const existsInTableData = existingRows.some(
            (row) =>
              row.companyId === companyId &&
              row.cityId === cityId &&
              row.publicationName === publicationId
          );

          if (!existsInTableData) {
            dataToSendFiltered.push({
              clientId,
              companyId,
              cityId: Number(cityId),
              pubGroupId: publicationId,
              isActive: "Y",
            });
          }
        });
      });
    });
    try {
      const response = await addNewCbcp(dataToSendFiltered);
      if (response.data.processStatus.statusCode === 1) {
        snack.success(response.data.processStatus.message);
        setHighlightRows(dataToSendFiltered);
        setAddLoading(false);
        setCompanies([]);
        setCity([]);
        setPublicationGroups([]);
        fetchCbCp();
        setShowSyncWarning(true);
      } else {
        snack.error("Please try again");
      }
    } catch (error) {
      snack.error("Something went wrong");
    } finally {
      setAddLoading(false);
    }
  }, [
    companies,
    city,
    publicationGroups,
    companyData,
    cityOptions,
    publicationData,
    tableData,
    clientId,
    clientData,
    setTableData,
    setHighlightRows,
    // fetchCbCp,
  ]);

  const blink = keyframes`
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: 0; }
`;

  return (
    <Stack direction={"row"} alignItems={"center"} flexWrap={"wrap"} gap={1}>
      <Typography component={"div"}>
        <CustomMultiSelect
          title="Companies"
          options={companyData}
          selectedItems={companies}
          setSelectedItems={setCompanies}
          keyId="companyId"
          keyName="companyName"
          dropdownWidth={300}
          dropdownToggleWidth={300}
          height={35}
        />
      </Typography>
      <TopCities
        cityGroups={cityGroups}
        selectedGroup={selectedCityGroup}
        setSelectedGroup={setSelectedCityGroup}
      />
      <Typography component={"div"}>
        <CustomMultiSelect
          title="Cities"
          options={cityOptions || []}
          selectedItems={city}
          setSelectedItems={setCity}
          keyId="cityId"
          keyName="cityName"
          dropdownWidth={300}
          dropdownToggleWidth={300}
          height={35}
        />
      </Typography>
      <Typography component={"div"}>
        <CustomMultiSelect
          title="PubGroups"
          options={publicationArray || []}
          selectedItems={publicationGroups}
          setSelectedItems={setPublicationGroups}
          keyId="pubGroupId"
          keyName="pubGroupName"
          dropdownWidth={300}
          dropdownToggleWidth={300}
          height={35}
        />
      </Typography>
      <Button
        variant="outlined"
        size="small"
        startIcon={<Clear />}
        onClick={() => {
          setSelectedCityGroup("");
          setCity([]);
          setPublicationGroups([]);
          setShowTopSelectMsg(false);
        }}
      >
        Clear
      </Button>
      <Box display={"flex"} alignItems={"center"}>
        <Button
          type="submit"
          onClick={handleAddNewRows}
          variant={addLoading ? "outlined" : "contained"}
          size="small"
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          {addLoading && <CircularProgress size={"1em"} />}
          Add
        </Button>

        {/* show message */}
        {showTopSelectMsg && (
          <Typography
            variant="caption"
            display="flex"
            alignItems="center"
            gap={0.5}
            sx={{
              animation: `${blink} 1s infinite`, // 1s cycle, infinite
              color: "primary.main", // optional: make it red
            }}
          >
            <KeyboardBackspaceIcon fontSize="small" />
            click to generate.
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

AddNewRow.propTypes = {
  cityOptions: PropTypes.array.isRequired,
  companyData: PropTypes.array.isRequired,
  publicationData: PropTypes.array.isRequired,
  tableData: PropTypes.array.isRequired,
  clientId: PropTypes.string.isRequired,
  clientData: PropTypes.array.isRequired,
  setHighlightRows: PropTypes.array.isRequired,
  setTableData: PropTypes.func.isRequired,
  clusterData: PropTypes.array,
  fetchCbCp: PropTypes.func.isRequired,
  showTopSelectMsg: PropTypes.bool.isRequired,
  setShowTopSelectMsg: PropTypes.func,
  setShowSyncWarning: PropTypes.func.isRequired,
};
