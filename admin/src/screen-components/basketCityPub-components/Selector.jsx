import * as React from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
// import SelectableList from "../../@core/SalactableList";
import toast from "react-hot-toast";
import axiosInstance from "../../../axiosConfig";
import { CircularProgress } from "@mui/material";
import CustomMultiSelect from "../../@core/CustomMultiSelect";

export default function Selector({
  cityData,
  publications,
  companyData,
  clientId,
  clusterData,
  fetchCBCP,
  city = [],
  setCity,
  handleClose = () => {},
  open,
}) {
  const [companies, setCompanies] = React.useState([]);
  const [selectedPublications, setSelectedPublications] = React.useState([]);
  const [generateLoading, setGetGenerateLoading] = React.useState(false);

  // * setting up default cluster details
  React.useEffect(() => {
    const companyIds = clusterData?.companies?.map((c) => c.companyId);
    const publicationIds = clusterData?.pubGroups?.map((p) => p.pubGroupId);
    const cityIds = clusterData?.cities?.map((c) => c.cityId);

    setCompanies(companyIds);
    setSelectedPublications([...new Set(publicationIds)]);
    setCity(cityIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // sorted city data
  const sortedCityData = React.useMemo(() => {
    return [...cityData]
      .sort((a, b) => a.cityName.localeCompare(b.cityName)) // Alphabetical
      .sort((a, b) => {
        const aSelected = city.includes(a.cityId);
        const bSelected = city.includes(b.cityId);
        if (aSelected && !bSelected) return -1;
        if (!aSelected && bSelected) return 1;
        return 0;
      });
  }, [cityData, city]);

  const sortedPublications = React.useMemo(() => {
    return [...publications]
      .sort((a, b) => a.pubGroupName.localeCompare(b.pubGroupName)) // Alphabetical
      .sort((a, b) => {
        const aSelected = selectedPublications.includes(a.pubGroupId);
        const bSelected = selectedPublications.includes(b.pubGroupId);
        if (aSelected && !bSelected) return -1;
        if (!aSelected && bSelected) return 1;
        return 0;
      });
  }, [publications, selectedPublications]);

  //* generating table data
  const generateCBCP = async () => {
    try {
      setGetGenerateLoading(true);
      if (
        !clientId ||
        !city.length ||
        !companies.length ||
        !selectedPublications.length
      ) {
        toast.error("All fields are required.");
        return;
      }
      const requestData = {
        clientId,
        companies: companies,
        cities: city,
        pubGroups: selectedPublications,
      };
      const response = await axiosInstance.post(`/generateCbcp`, requestData);

      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        setCompanies([]);
        setCity([]);
        setSelectedPublications([]);
        fetchCBCP();
        handleClose();
      } else {
        toast.error("Error while generating");
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setGetGenerateLoading(false);
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          border: "1px solid #ccc",
          padding: 1,
          borderRadius: 3,
        }}
      >
        <CustomMultiSelect
          keyId="companyId"
          keyName="companyName"
          options={companyData}
          data={companyData}
          idKey="companyId"
          nameKey="companyName"
          selectedItems={companies}
          setSelectedItems={setCompanies}
          placeholder={"Select Companies"}
        />

        <CustomMultiSelect
          options={sortedCityData}
          keyId="cityId"
          keyName="cityName"
          data={sortedCityData}
          idKey="cityId"
          nameKey="cityName"
          selectedItems={city}
          setSelectedItems={setCity}
          placeholder={"Select City"}
        />
        <CustomMultiSelect
          options={sortedPublications}
          keyId="pubGroupId"
          keyName="pubGroupName"
          data={sortedPublications}
          idKey="pubGroupId"
          nameKey="pubGroupName"
          selectedItems={selectedPublications}
          setSelectedItems={setSelectedPublications}
          placeholder={"Select PublicationGroup"}
        />
      </Box>
      <Typography component={"div"} textAlign={"center"} mt={3}>
        <Button
          onClick={generateCBCP}
          variant={generateLoading ? "outlined" : "contained"}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
          fullWidth
          disabled={generateLoading}
        >
          {generateLoading && <CircularProgress size={"1em"} />}
          Generate
        </Button>
      </Typography>
    </Box>
  );
}

Selector.propTypes = {
  cityData: PropTypes.arrayOf(
    PropTypes.shape({
      cityId: PropTypes.number.isRequired,
      cityName: PropTypes.string.isRequired,
    })
  ).isRequired,
  publications: PropTypes.arrayOf(
    PropTypes.shape({
      pubGroupId: PropTypes.number.isRequired,
      pubGroupName: PropTypes.string.isRequired,
    })
  ).isRequired,
  companyData: PropTypes.arrayOf(
    PropTypes.shape({
      companyId: PropTypes.number.isRequired,
      companyName: PropTypes.string.isRequired,
    })
  ).isRequired,
  clientId: PropTypes.string.isRequired,
  clusterData: PropTypes.array,
  fetchCBCP: PropTypes.func,
  city: PropTypes.array,
  setCity: PropTypes.func,
  handleClose: PropTypes.func,
  open: PropTypes.bool,
};
