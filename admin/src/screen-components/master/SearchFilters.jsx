import { Box, Button, CircularProgress, Paper } from "@mui/material";
import YesOrNo from "../../@core/YesOrNo";
import CustomTextField from "../../@core/CutsomTextField";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { Fragment, useContext, useState } from "react";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import { ResearchContext } from "../../context/ContextProvider";
import { Add, Delete, Search } from "@mui/icons-material";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));
const SearchFilters = ({
  handleOpen,
  setData = () => {},
  loading,
  setLoading = () => {},
  endpoint,
  deleteEndPoint,
  selectedItems = [],
  // fetchAfterSave,
  setFetchAfterSave,
  globalKey,
  globalKeyToSend,
  setSelectedItems = () => {},
}) => {
  const classes = useStyle();
  const { screenPermissions } = useContext(ResearchContext);

  const [isActive, setIsActive] = useState("All");
  const [searchText, setSearchText] = useState("");

  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleDeleteOpenOrClose = () => setDeleteOpen((prev) => !prev);

  const handleFormSubmit = async (event) => {
    event?.preventDefault();
    try {
      setLoading(true);
      const params = {
        // userType: "CL",
      };
      if (!screenPermissions?.SuperUser) {
        params.userType = "CL";
      }
      if (searchText) {
        params.searchText = searchText;
      }
      if (isActive === "Active" || isActive === "In Active") {
        params.isActive = isActive === "Active" ? "Y" : "N";
      }

      const response = await axiosInstance.get(endpoint, { params });
      if (response.data.responseData.statusCode === 1) {
        setData(response.data.responseData?.data);
        setFetchAfterSave(false);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const key = "pubGroupId";
      const keyToSend = "pubGroupIds";
      const Ids = selectedItems.map(
        (item) => item[globalKey ? globalKey : key]
      );

      const response = await axiosInstance.delete(
        `${deleteEndPoint}?${
          globalKeyToSend ? globalKeyToSend : keyToSend
        }=${Ids.join(",")}`
      );

      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);

        setData((prev) =>
          prev.filter(
            (item) => !Ids.includes(item[globalKey ? globalKey : key])
          )
        );
        handleFormSubmit();
        setSelectedItems([]);
        handleDeleteOpenOrClose();
      } else {
        toast.error(response.data.processStatus.message);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };

  return (
    <Fragment>
      <form onSubmit={handleFormSubmit}>
        <Box
          component={Paper}
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            p: 0.5,
          }}
        >
          <CustomTextField
            placeholder={"Search Text"}
            width={200}
            type={"text"}
            value={searchText}
            setValue={setSearchText}
            isMediumSize
          />
          <YesOrNo
            classes={classes}
            mapValue={["All", "Active", "In Active"]}
            width={100}
            placeholder="IsActive"
            value={isActive}
            setValue={setIsActive}
          />
          <Button
            variant="outlined"
            size="small"
            type="submit"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            startIcon={loading ? <CircularProgress size={"1em"} /> : <Search />}
          >
            Search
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
            size="small"
            color="error"
            onClick={handleDeleteOpenOrClose}
            startIcon={<Delete />}
            disabled={!selectedItems.length}
          >
            Delete
          </Button>
        </Box>
      </form>
      <DeleteConfirmationDialog
        onClose={handleDeleteOpenOrClose}
        open={deleteOpen}
        onDelete={handleDelete}
      />
    </Fragment>
  );
};

SearchFilters.propTypes = {
  handleOpen: PropTypes.func.isRequired,
  setData: PropTypes.func,
  setLoading: PropTypes.func,
  loading: PropTypes.bool,
  endpoint: PropTypes.string,
  deleteEndPoint: PropTypes.string,
  selectedItems: PropTypes.array,
  // fetchAfterSave: PropTypes.bool,
  setFetchAfterSave: PropTypes.func,
  globalKey: PropTypes.string,
  globalKeyToSend: PropTypes.string,
  setSelectedItems: PropTypes.func,
};

export default SearchFilters;
