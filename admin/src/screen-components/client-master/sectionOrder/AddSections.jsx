import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import useFetchMongoData from "../../../hooks/useFetchMongoData";
import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

const AddSections = ({
  activeColumns = [],
  clientId,
  fetchSectionDetails = () => {},
}) => {
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const { data } = useFetchMongoData(`/sectionsDDL`);
  const columns = useMemo(() => {
    return data?.responseData?.data?.sectionList || [];
  }, [data?.responseData?.data?.sectionList]);

  const handleChange = (e) => {
    const {
      target: { value },
    } = e;
    setSelectedColumns(typeof value === "string" ? value.split(",") : value);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const changedRows = selectedColumns.map((column) => {
        return columns.find((c) => c.mailSectionId === column);
      });

      const requestData = {
        clientId,
        sections: changedRows.map((row) => ({
          mailSectionId: row.mailSectionId,
          mailSection: row.mailSection,
          sortOrder: row.sortOrder,
        })),
      };

      const response = await axiosInstance.post("/addMailSection", requestData);
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message.success[0]?.status);
        fetchSectionDetails();
        setSelectedColumns([]);
      } else {
        toast.error(response.data.processStatus.message.error[0]?.status);
      }
    } catch (error) {
      toast.error("Error while adding section.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        width: 500,
        mt: 0.4,
      }}
    >
      <FormControl id="add-section" size="small" fullWidth>
        <InputLabel id="add-section">Add Sections</InputLabel>
        <Select
          labelId="add-section"
          label="Add Sections"
          fullWidth
          multiple
          value={selectedColumns}
          onChange={handleChange}
        >
          {columns.map((column) => (
            <MenuItem
              key={column.mailSectionId}
              value={column.mailSectionId}
              disabled={activeColumns
                .map((i) => i.id)
                .includes(column.mailSectionId)}
            >
              {column.mailSection}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Button
        size="small"
        variant="outlined"
        onClick={handleSubmit}
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
        disabled={loading || !selectedColumns.length}
      >
        {loading ? <CircularProgress size={"1.9em"} /> : <AddIcon />}
      </Button>
    </Box>
  );
};

AddSections.propTypes = {
  activeColumns: PropTypes.arrayOf(
    PropTypes.shape({
      mailSectionId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      mailSection: PropTypes.string.isRequired,
    })
  ),
  clientId: PropTypes.string,
  fetchSectionDetails: PropTypes.func,
};
export default AddSections;
