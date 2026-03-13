import PropTypes from "prop-types";
import { Fragment, useState } from "react";
import { Box, Button, CircularProgress, Typography, Paper } from "@mui/material";
import { makeStyles } from "@mui/styles";
import toast from "react-hot-toast";
import { editionTypes, pubTypesAll } from "../../constants/dataArray";
import axiosInstance from "../../../axiosConfig";
import YesOrNo from "../../@core/YesOrNo";
import OnlineAddModal from "./OnlineAddModal";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import CustomTextField from "../../@core/CutsomTextField";
import { Add, Clear, Delete, Search } from "@mui/icons-material";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import { formatMediaDate } from "../../utils/formatMediaDate";
import useCountryMaster from "../../hooks/useCountryMaster";
import CustomMultiSelect from "../../@core/CustomMultiSelect";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const SearchFiltersOnline = ({
  setPublicationData,
  fetchLoading,
  setFetchLoading,
  selectedItems,
  setSelectedItems,
  setSelectionModal,
}) => {
  const classes = useStyle();
  const [fromDate, setFromDate] = useState("");
  const [dateNow, setDateNow] = useState("");
  const [searchText, setSearchText] = useState("");
  const [pubType, setPubType] = useState("");
  const [isActive, setIsActive] = useState("All");
  const [type, setType] = useState("");
  const [populate, setPopulate] = useState("");
  const [edition, setEdition] = useState("");
  const [subscription, setSubscription] = useState("");
  const [selectedCountries, setSelectedCountries] = useState([]);

  const { countries: countryOptions } = useCountryMaster();

  const [openAddPublication, setOpenAddPublication] = useState(false);
  const handleOpen = () => setOpenAddPublication(true);
  const handleClose = () => setOpenAddPublication(false);

  const [openDeleteConfirmation, setOpenDeleteConfirmation] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setFetchLoading(true);

      const rawParams = {
        searchText,
        fromDate: fromDate ? formatMediaDate(fromDate, "online") : undefined,
        toDate: dateNow ? formatMediaDate(dateNow, "online") : undefined,
        publicationType:
          pubType && pubType !== "ALL" ? pubType.toLowerCase() : undefined,
        editionType: edition || undefined,
        newsType: type || undefined,
        subscriptionType: subscription || undefined,
        populate: populate ? (populate === "Yes" ? "Y" : "N") : undefined,
        isActive:
          isActive && isActive !== "All"
            ? isActive === "Yes"
              ? "Y"
              : "N"
            : undefined,
        countryIds:
          selectedCountries.length > 0
            ? selectedCountries.join(",")
            : undefined,
      };

      // Remove undefined fields
      const params = Object.fromEntries(
        Object.entries(rawParams).filter(([_, v]) => v !== undefined)
      );

      const response = await axiosInstance.get("publicationMasterOnline", {
        params,
      });

      if (response.data.apiStatus.statusCode === 1) {
        setPublicationData(response.data.responseData.data || []);
      } else {
        setPublicationData([]);
        toast.error(response.data.processStatus.message);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const publicationIds = selectedItems.map((item) => item.publicationId);

      const response = await axiosInstance.delete(
        `removeOnlinePublication?publicationIds=${publicationIds.join(",")}`
      );

      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        setPublicationData((prevData) =>
          prevData.filter(
            (publication) => !publicationIds.includes(publication.publicationId)
          )
        );
        setSelectedItems([]);
        setSelectionModal([]);
        setOpenDeleteConfirmation(false);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  return (
    <Fragment>
      <Paper variant="outlined" sx={{ p: 1.5 }}>
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <BaseDatePicker
            label="Subscription Start"
            size="small"
            showTime={false}
            value={fromDate}
            onChange={(value) => setFromDate(value)}
          />
          <BaseDatePicker
            label="Subscription End"
            size="small"
            showTime={false}
            value={dateNow}
            onChange={(value) => setDateNow(value)}
          />
          <CustomTextField
            value={searchText}
            setValue={setSearchText}
            width={200}
            placeholder={"Search text"}
            type={"text"}
            isMediumSize
          />
          <YesOrNo
            classes={classes}
            placeholder="Pub Type"
            mapValue={pubTypesAll}
            value={pubType}
            setValue={setPubType}
            width={120}
          />
          <YesOrNo
            classes={classes}
            placeholder="Active"
            mapValue={["Yes", "No", "All"]}
            value={isActive}
            setValue={setIsActive}
            width={120}
          />
          <YesOrNo
            classes={classes}
            placeholder="Type"
            mapValue={["YPT", "TPT", "POST"]}
            value={type}
            setValue={setType}
            width={120}
          />
          <YesOrNo
            classes={classes}
            placeholder="Subscription"
            mapValue={["Vendor"]}
            value={subscription}
            setValue={setSubscription}
            width={120}
          />
          <YesOrNo
            classes={classes}
            placeholder="Populate"
            mapValue={["Yes", "No"]}
            value={populate}
            setValue={setPopulate}
            width={120}
          />
          <Typography component={"div"} sx={{ width: 250 }}>
            <CustomSingleSelect
              dropdownToggleWidth={250}
              dropdownWidth={250}
              keyId="id"
              keyName="name"
              options={editionTypes}
              selectedItem={edition}
              setSelectedItem={setEdition}
              title="Edition"
              height={35}
            />
          </Typography>
          <Box sx={{ minWidth: 200 }}>
            <CustomMultiSelect
              dropdownToggleWidth={200}
              dropdownWidth={300}
              keyId="countryId"
              keyName="countryName"
              options={countryOptions}
              title="Country"
              height={35}
              selectedItems={selectedCountries}
              setSelectedItems={setSelectedCountries}
            />
          </Box>
          <Button
            variant={fetchLoading ? "outlined" : "contained"}
            size="small"
            type="submit"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            startIcon={
              fetchLoading ? <CircularProgress size={"1em"} /> : <Search />
            }
          >
            Search
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              setFromDate("");
              setDateNow("");
              setSearchText("");
              setPubType("");
              setIsActive("All");
              setType("");
              setPopulate("");
              setEdition("");
              setSubscription("");
              setSelectedCountries([]);
              setSelectedItems([]);
              setPublicationData([]);
            }}
            startIcon={<Clear />}
          >
            Clear
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleOpen}
            startIcon={<Add />}
          >
            Add
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => setOpenDeleteConfirmation(true)}
            disabled={!selectedItems.length}
            startIcon={<Delete />}
          >
            Delete
          </Button>
        </Box>
      </Paper>

      <OnlineAddModal open={openAddPublication} handleClose={handleClose} />
      <DeleteConfirmationDialog
        open={openDeleteConfirmation}
        onDelete={handleDelete}
        onClose={() => setOpenDeleteConfirmation(false)}
      />
    </Fragment >
  );
};

SearchFiltersOnline.propTypes = {
  setPublicationData: PropTypes.func.isRequired,
  fetchLoading: PropTypes.bool.isRequired,
  setFetchLoading: PropTypes.func.isRequired,
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
};

export default SearchFiltersOnline;
