import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import { useCallback, useState } from "react";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import SocialMediaEditModal from "./SocialMediaEditModal";
import { Add, Search } from "@mui/icons-material";
import useDropdowns from "../../hooks/useDropdowns";

const SearchFilters = ({ loading, setLoading, setMediaData }) => {
  const [selectedClient, setSelectedClient] = useState("");
  const [open, setOpen] = useState(false);
  const { clientsArray } = useDropdowns();

  //   * update or search
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      try {
        setLoading(true);
        const params = {};

        if (selectedClient) {
          params.clientId = selectedClient;
        }
        const response = await axiosInstance.get(`/socialMediaData`, {
          params,
        });
        if (response.data.responseData.statusCode === 1) {
          setMediaData(response.data.responseData.data);
        } else {
          toast.error(response.data.responseData.message);
          setMediaData([]);
        }
      } catch (error) {
        toast.error("Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
    [selectedClient, setLoading, setMediaData]
  );
  return (
    <Box component={Paper}>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexWrap: "wrap", my: 2, gap: 1 }}
      >
        <Typography>
          <CustomSingleSelect
            title="Client"
            dropdownWidth={350}
            dropdownToggleWidth={350}
            keyId="clientId"
            keyName="clientName"
            options={clientsArray}
            selectedItem={selectedClient}
            setSelectedItem={setSelectedClient}
            height={35}
          />
        </Typography>
        <Button
          type="submit"
          variant={loading ? "outlined" : "contained"}
          size="small"
          sx={{ display: "flex", gap: 1 }}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
        >
          Search
        </Button>
        <Button
          type="button"
          variant="outlined"
          size="small"
          onClick={() => setOpen(true)}
          startIcon={<Add />}
        >
          Add
        </Button>
      </Box>
      <SocialMediaEditModal
        open={open}
        handleClose={() => setOpen(false)}
        selectedRow={null}
        fromWhere="Add"
      />
    </Box>
  );
};

SearchFilters.propTypes = {
  loading: PropTypes.bool.isRequired,
  setLoading: PropTypes.func.isRequired,
  setMediaData: PropTypes.func.isRequired,
};
export default SearchFilters;
